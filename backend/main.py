"""
Hospital AI Queue Optimizer — FastAPI Application
===================================================

Main entry-point that wires together the database, ML predictor,
queue optimizer, and exposes a full REST API for the frontend.

Run with:
    uvicorn main:app --reload --port 8000
"""

# ─── Path setup for ML module ───────────────────────────────────────────────
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

# ─── Standard library ───────────────────────────────────────────────────────
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from contextlib import asynccontextmanager

# ─── Third-party ─────────────────────────────────────────────────────────────
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# ─── Local modules ───────────────────────────────────────────────────────────
from models import (
    PatientCreate,
    PatientResponse,
    PredictionRequest,
    PredictionResponse,
    DoctorResponse,
    DashboardResponse,
    AnalyticsResponse,
)
import database as db
import queue_optimizer as qo

# ─── ML Predictor (graceful fallback) ───────────────────────────────────────
_predictor = None

try:
    from ml.predictor import DurationPredictor

    _predictor = DurationPredictor()
    print("[ML] DurationPredictor loaded successfully.")
except Exception as exc:
    print(f"[ML] Could not load DurationPredictor: {exc}")
    print("[ML] Falling back to heuristic duration estimation.")


def _predict_duration(features: dict) -> dict:
    """
    Run the ML predictor or fall back to a sensible heuristic.
    Returns {"predicted_duration", "confidence", "model_name", "model_metrics"}.
    """
    if _predictor is not None:
        try:
            result = _predictor.predict(features)
            # The predictor may return a dict or a single float
            if isinstance(result, dict):
                return {
                    "predicted_duration": round(float(result.get("predicted_duration", result.get("prediction", 15))), 1),
                    "confidence": result.get("confidence", _confidence_label()),
                    "model_name": result.get("model_name", "DurationPredictor"),
                    "model_metrics": result.get("model_metrics", result.get("metrics", {})),
                }
            else:
                duration = round(float(result), 1)
                # Try to pull metrics from predictor attributes
                metrics = {}
                model_name = "DurationPredictor"
                confidence = _confidence_label()
                if hasattr(_predictor, "get_metrics"):
                    metrics = _predictor.get_metrics()
                if hasattr(_predictor, "model_name"):
                    model_name = _predictor.model_name
                if hasattr(_predictor, "r2_score"):
                    confidence = _confidence_from_r2(_predictor.r2_score)
                return {
                    "predicted_duration": duration,
                    "confidence": confidence,
                    "model_name": model_name,
                    "model_metrics": metrics,
                }
        except Exception as exc:
            print(f"[ML] Prediction error: {exc}; using heuristic.")

    # Heuristic fallback
    return _heuristic_prediction(features)


def _heuristic_prediction(features: dict) -> dict:
    """Rule-based duration estimate when ML model is unavailable."""
    base = 10.0
    severity = features.get("severity", 1)
    base += severity * 3

    visit_type = features.get("visit_type", 0)
    if visit_type == 0:  # New
        base += 5
    elif visit_type == 2:  # Emergency
        base += 10

    age = features.get("age", 30)
    if age > 60:
        base += 5
    elif age < 5:
        base += 3

    symptoms_count = features.get("symptoms_count", 1)
    base += symptoms_count * 1.5

    if features.get("is_emergency"):
        base += 8

    return {
        "predicted_duration": round(base, 1),
        "confidence": "Low (heuristic)",
        "model_name": "HeuristicEstimator",
        "model_metrics": {"method": "rule_based"},
    }


def _confidence_from_r2(r2: float) -> str:
    """Map R² score to a human-readable confidence label."""
    if r2 >= 0.85:
        return "High"
    elif r2 >= 0.65:
        return "Medium"
    else:
        return "Low"


def _confidence_label() -> str:
    """Default confidence when we can't compute from R²."""
    return "Medium"


# ─── Patient dict → PatientResponse ─────────────────────────────────────────

def _patient_to_response(p: dict) -> PatientResponse:
    """Convert a raw DB dict to the Pydantic response model."""
    return PatientResponse(
        id=p["id"],
        name=p["name"],
        age=p["age"],
        gender=p["gender"],
        department=p["department"],
        visit_type=p["visit_type"],
        severity=p["severity"],
        symptoms=p.get("symptoms") or "",
        doctor_id=p.get("doctor_id") or 0,
        appointment_time=p.get("appointment_time") or "",
        arrival_time=p.get("arrival_time") or "",
        predicted_duration=p.get("predicted_duration"),
        predicted_wait_time=p.get("predicted_wait_time"),
        status=p.get("status", "waiting"),
        priority_score=p.get("priority_score", 0) or 0,
        queue_position=p.get("queue_position"),
        is_late_arrival=bool(p.get("is_late_arrival", False)),
        is_emergency=bool(p.get("is_emergency", False)),
        previous_visits=p.get("previous_visits", 0) or 0,
        created_at=p.get("created_at") or datetime.now().isoformat(),
    )


# ─── Lifespan (startup / shutdown) ──────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize DB on startup."""
    db.init_db()
    print("[DB] Database initialized and doctors seeded.")
    yield


# ─── App Factory ─────────────────────────────────────────────────────────────

app = FastAPI(
    title="Hospital AI Queue Optimizer",
    description="AI-powered patient queue management with ML duration prediction",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ═════════════════════════════════════════════════════════════════════════════
#  ENDPOINTS
# ═════════════════════════════════════════════════════════════════════════════


# ─── POST /api/predict ───────────────────────────────────────────────────────

@app.post("/api/predict", response_model=PredictionResponse)
async def predict_duration(req: PredictionRequest) -> PredictionResponse:
    """Standalone ML prediction for consultation duration."""
    features = {
        "age": req.age,
        "gender": qo.GENDER_MAP.get(req.gender, 0),
        "department": qo.DEPARTMENT_MAP.get(req.department, 0),
        "visit_type": qo.VISIT_TYPE_MAP.get(req.visit_type, 0),
        "severity": req.severity,
        "symptoms_count": req.symptoms_count,
        "doctor_id": req.doctor_id,
        "previous_visits": req.previous_visits,
        "day_of_week": datetime.now().weekday(),
        "hour": datetime.now().hour if 8 <= datetime.now().hour <= 17 else 10,
        "is_late_arrival": 1 if req.is_late_arrival else 0,
        "is_emergency": 1 if req.is_emergency else 0,
    }

    result = _predict_duration(features)
    return PredictionResponse(**result)


# ─── POST /api/patient ──────────────────────────────────────────────────────

@app.post("/api/patient", response_model=PatientResponse)
async def create_patient(patient: PatientCreate) -> PatientResponse:
    """Register a new patient: predict duration, score priority, persist."""
    patient_dict = patient.model_dump()

    # 1. Convert to ML features and predict
    features = qo.get_feature_dict(patient_dict)
    prediction = _predict_duration(features)
    patient_dict["predicted_duration"] = prediction["predicted_duration"]

    # 2. Set arrival time if not provided
    if not patient_dict.get("arrival_time"):
        patient_dict["arrival_time"] = datetime.now().isoformat()

    # 3. Auto-assign doctor if not specified
    if not patient_dict.get("doctor_id") or patient_dict["doctor_id"] == 0:
        patient_dict["doctor_id"] = _auto_assign_doctor(patient_dict["department"])

    # 4. Calculate priority score
    patient_dict["priority_score"] = qo.calculate_priority_score(patient_dict)

    # 5. Persist
    saved = db.add_patient(patient_dict)

    return _patient_to_response(saved)


def _auto_assign_doctor(department: str) -> int:
    """Pick the available doctor in the department with the shortest queue."""
    doctors = db.get_all_doctors()
    dept_doctors = [d for d in doctors if d["department"] == department and d["is_available"]]

    if not dept_doctors:
        # Fall back to any doctor in that department (even unavailable)
        dept_doctors = [d for d in doctors if d["department"] == department]
    if not dept_doctors:
        # Last resort: first available doctor
        dept_doctors = [d for d in doctors if d["is_available"]]
    if not dept_doctors:
        return 1  # absolute fallback

    # Pick doctor with smallest queue
    best_doc = dept_doctors[0]
    best_queue_len = len(db.get_doctor_queue(best_doc["id"]))

    for doc in dept_doctors[1:]:
        q_len = len(db.get_doctor_queue(doc["id"]))
        if q_len < best_queue_len:
            best_doc = doc
            best_queue_len = q_len

    return best_doc["id"]


# ─── GET /api/queue ──────────────────────────────────────────────────────────

@app.get("/api/queue")
async def get_queue() -> dict:
    """Return original (arrival-order) and optimized queues."""
    waiting = db.get_waiting_patients()
    original = [_patient_to_response(p) for p in waiting]

    optimized_list = qo.optimize_queue([dict(p) for p in waiting])
    optimized = [_patient_to_response(p) for p in optimized_list]

    return {"original": original, "optimized": optimized}


# ─── POST /api/optimize ─────────────────────────────────────────────────────

@app.post("/api/optimize")
async def optimize_queue_endpoint() -> dict:
    """Re-run the optimizer on all waiting patients and persist new positions."""
    waiting = db.get_waiting_patients()
    optimized = qo.optimize_queue([dict(p) for p in waiting])

    # Persist updated scores, positions, wait times
    for p in optimized:
        db.update_patient(p["id"], {
            "priority_score": p["priority_score"],
            "queue_position": p["queue_position"],
            "predicted_wait_time": p["predicted_wait_time"],
        })

    return {
        "message": "Queue optimized successfully",
        "queue": [_patient_to_response(p) for p in optimized],
    }


# ─── POST /api/emergency ────────────────────────────────────────────────────

@app.post("/api/emergency")
async def handle_emergency(patient: PatientCreate) -> dict:
    """
    Register an emergency patient, insert into queue with top priority,
    and notify affected patients.
    """
    patient_dict = patient.model_dump()
    patient_dict["is_emergency"] = True
    patient_dict["visit_type"] = "Emergency"

    if not patient_dict.get("arrival_time"):
        patient_dict["arrival_time"] = datetime.now().isoformat()

    # Predict duration
    features = qo.get_feature_dict(patient_dict)
    prediction = _predict_duration(features)
    patient_dict["predicted_duration"] = prediction["predicted_duration"]

    # Auto-assign doctor
    if not patient_dict.get("doctor_id") or patient_dict["doctor_id"] == 0:
        patient_dict["doctor_id"] = _auto_assign_doctor(patient_dict["department"])

    patient_dict["priority_score"] = qo.calculate_priority_score(patient_dict)

    # Persist the emergency patient
    saved = db.add_patient(patient_dict)

    # Get current queue and insert emergency
    waiting = db.get_waiting_patients()
    queue_dicts = [dict(p) for p in waiting if p["id"] != saved["id"]]
    emergency_dict = dict(saved)

    updated_queue, notifications = qo.handle_emergency_insertion(
        emergency_dict, queue_dicts
    )

    # Persist all updated positions
    for p in updated_queue:
        db.update_patient(p["id"], {
            "priority_score": p["priority_score"],
            "queue_position": p["queue_position"],
            "predicted_wait_time": p["predicted_wait_time"],
        })

    return {
        "patient": _patient_to_response(
            db.get_patient(saved["id"])  # type: ignore[arg-type]
        ),
        "queue": [_patient_to_response(p) for p in updated_queue],
        "notifications": notifications,
    }


# ─── POST /api/late-arrival ─────────────────────────────────────────────────

@app.post("/api/late-arrival")
async def handle_late_arrival_endpoint(body: dict) -> dict:
    """Handle a patient who arrived late. Expects {patient_id: int}."""
    patient_id = body.get("patient_id")
    if not patient_id:
        raise HTTPException(status_code=400, detail="patient_id is required")

    existing = db.get_patient(patient_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Patient not found")

    # Mark as late
    db.update_patient(patient_id, {
        "is_late_arrival": 1,
        "arrival_time": datetime.now().isoformat(),
    })

    waiting = db.get_waiting_patients()
    queue_dicts = [dict(p) for p in waiting]

    updated_queue, updated_patient, notifications = qo.handle_late_arrival(
        patient_id, queue_dicts
    )

    # Persist
    for p in updated_queue:
        db.update_patient(p["id"], {
            "priority_score": p["priority_score"],
            "queue_position": p["queue_position"],
            "predicted_wait_time": p["predicted_wait_time"],
            "is_late_arrival": 1 if p.get("is_late_arrival") else 0,
        })

    refreshed = db.get_patient(patient_id)
    return {
        "patient": _patient_to_response(refreshed) if refreshed else None,
        "queue": [_patient_to_response(p) for p in updated_queue],
        "notifications": notifications,
    }


# ─── GET /api/dashboard ─────────────────────────────────────────────────────

@app.get("/api/dashboard", response_model=DashboardResponse)
async def get_dashboard() -> DashboardResponse:
    """Aggregated KPIs for the dashboard view."""
    status_counts = db.count_patients_by_status()
    doctors = db.get_all_doctors()

    total_patients = sum(status_counts.values())
    patients_waiting = status_counts.get("waiting", 0)
    patients_in_consultation = status_counts.get("in_consultation", 0)
    patients_completed = status_counts.get("completed", 0)

    return DashboardResponse(
        total_patients=total_patients,
        patients_waiting=patients_waiting,
        patients_in_consultation=patients_in_consultation,
        patients_completed=patients_completed,
        avg_wait_time=db.get_avg_wait_time(),
        avg_consultation_time=db.get_avg_consultation_time(),
        doctors_available=sum(1 for d in doctors if d["is_available"]),
        total_doctors=len(doctors),
        emergencies_today=db.count_emergencies_today(),
        late_arrivals_today=db.count_late_arrivals_today(),
        prediction_accuracy=db.get_prediction_accuracy(),
    )


# ─── GET /api/doctors ───────────────────────────────────────────────────────

@app.get("/api/doctors", response_model=List[DoctorResponse])
async def list_doctors() -> List[DoctorResponse]:
    """Return all doctors with their current status and queue."""
    return [_build_doctor_response(d) for d in db.get_all_doctors()]


# ─── GET /api/doctors/{doctor_id} ────────────────────────────────────────────

@app.get("/api/doctors/{doctor_id}", response_model=DoctorResponse)
async def get_doctor_detail(doctor_id: int) -> DoctorResponse:
    """Return detailed info for a single doctor."""
    doc = db.get_doctor(doctor_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return _build_doctor_response(doc)


def _build_doctor_response(doc: dict) -> DoctorResponse:
    """Assemble a DoctorResponse from a doctor dict + related patients."""
    current_patient_raw = db.get_doctor_current_patient(doc["id"])
    current_patient = (
        _patient_to_response(current_patient_raw) if current_patient_raw else None
    )

    queue_raw = db.get_doctor_queue(doc["id"])
    queue = [_patient_to_response(p) for p in queue_raw]

    next_patient = queue[0] if queue else None

    # Expected finish time: now + current patient remaining + total queue
    expected_finish: Optional[str] = None
    total_mins = 0.0
    if current_patient and current_patient.predicted_duration:
        total_mins += current_patient.predicted_duration
    for p in queue:
        total_mins += p.predicted_duration or 15
    if total_mins > 0:
        finish_dt = datetime.now() + timedelta(minutes=total_mins)
        expected_finish = finish_dt.strftime("%I:%M %p")

    return DoctorResponse(
        id=doc["id"],
        name=doc["name"],
        department=doc["department"],
        is_available=bool(doc["is_available"]),
        current_patient=current_patient,
        next_patient=next_patient,
        queue=queue,
        patients_seen_today=doc.get("patients_seen_today", 0) or 0,
        expected_finish_time=expected_finish,
        total_idle_time=doc.get("total_idle_time", 0) or 0,
    )


# ─── POST /api/complete/{patient_id} ────────────────────────────────────────

@app.post("/api/complete/{patient_id}")
async def complete_patient(patient_id: int) -> dict:
    """Mark a patient as completed and update doctor stats."""
    patient = db.get_patient(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    # Calculate actual duration
    actual_duration: Optional[float] = None
    if patient.get("arrival_time"):
        try:
            arrival = datetime.fromisoformat(patient["arrival_time"])
            actual_duration = round(
                (datetime.now() - arrival).total_seconds() / 60, 1
            )
        except (ValueError, TypeError):
            actual_duration = patient.get("predicted_duration", 15)
    else:
        actual_duration = patient.get("predicted_duration", 15)

    # Update patient
    db.update_patient(patient_id, {
        "status": "completed",
        "actual_duration": actual_duration,
    })

    # Update doctor stats
    doctor_id = patient.get("doctor_id")
    if doctor_id:
        doc = db.get_doctor(doctor_id)
        if doc:
            db.update_doctor(doctor_id, {
                "patients_seen_today": (doc.get("patients_seen_today") or 0) + 1,
                "current_patient_id": None,
                "is_available": 1,
            })

    updated = db.get_patient(patient_id)
    return {
        "message": f"Patient {patient_id} marked as completed",
        "patient": _patient_to_response(updated) if updated else None,
        "actual_duration": actual_duration,
    }


# ─── GET /api/analytics ─────────────────────────────────────────────────────

@app.get("/api/analytics", response_model=AnalyticsResponse)
async def get_analytics() -> AnalyticsResponse:
    """Comprehensive analytics computed from the database."""
    all_patients = db.get_all_patients()
    all_doctors = db.get_all_doctors()

    # ── Average wait by department ───────────────────────────────────────
    dept_waits: Dict[str, List[float]] = {}
    for p in all_patients:
        dept = p["department"]
        wt = p.get("predicted_wait_time")
        if wt is not None:
            dept_waits.setdefault(dept, []).append(wt)
    avg_wait_by_department = {
        dept: round(sum(vals) / len(vals), 1) for dept, vals in dept_waits.items()
    }

    # ── Doctor utilization ───────────────────────────────────────────────
    doctor_utilization: List[dict] = []
    for doc in all_doctors:
        doc_patients = [p for p in all_patients if p.get("doctor_id") == doc["id"]]
        completed = [p for p in doc_patients if p.get("status") == "completed"]
        total_consult = sum(p.get("actual_duration", 0) or 0 for p in completed)
        working_hours = 8 * 60  # 480 minutes
        utilization_pct = round((total_consult / working_hours) * 100, 1) if working_hours else 0

        doctor_utilization.append({
            "doctor_id": doc["id"],
            "doctor_name": doc["name"],
            "department": doc["department"],
            "patients_seen": doc.get("patients_seen_today", 0) or 0,
            "total_consultation_minutes": round(total_consult, 1),
            "utilization_percent": min(utilization_pct, 100),
            "is_available": bool(doc["is_available"]),
        })

    # ── Emergency stats ──────────────────────────────────────────────────
    emergencies = [p for p in all_patients if p.get("is_emergency")]
    emergency_completed = [p for p in emergencies if p.get("status") == "completed"]
    avg_emergency_duration = (
        round(
            sum(p.get("actual_duration", 0) or 0 for p in emergency_completed)
            / len(emergency_completed),
            1,
        )
        if emergency_completed
        else 0
    )
    emergency_stats = {
        "total": len(emergencies),
        "completed": len(emergency_completed),
        "waiting": len([p for p in emergencies if p.get("status") == "waiting"]),
        "avg_duration": avg_emergency_duration,
    }

    # ── Late arrival stats ───────────────────────────────────────────────
    late_arrivals = [p for p in all_patients if p.get("is_late_arrival")]
    late_arrival_stats = {
        "total": len(late_arrivals),
        "percentage": (
            round(len(late_arrivals) / len(all_patients) * 100, 1)
            if all_patients
            else 0
        ),
        "avg_delay_penalty": 30,  # fixed penalty from the algorithm
    }

    # ── Hourly patient flow ──────────────────────────────────────────────
    hourly_counts: Dict[int, int] = {h: 0 for h in range(8, 18)}
    for p in all_patients:
        created = p.get("created_at", "")
        if created:
            try:
                dt = datetime.fromisoformat(created)
                if 8 <= dt.hour < 18:
                    hourly_counts[dt.hour] += 1
            except (ValueError, TypeError):
                pass
    hourly_patient_flow = [
        {"hour": h, "label": f"{h}:00", "patients": c}
        for h, c in sorted(hourly_counts.items())
    ]

    # ── Severity distribution ────────────────────────────────────────────
    severity_counts: Dict[str, int] = {}
    for p in all_patients:
        s = str(p.get("severity", 1))
        severity_counts[s] = severity_counts.get(s, 0) + 1
    severity_distribution = severity_counts

    # ── Department distribution ──────────────────────────────────────────
    dept_counts: Dict[str, int] = {}
    for p in all_patients:
        d = p["department"]
        dept_counts[d] = dept_counts.get(d, 0) + 1
    department_distribution = dept_counts

    # ── Consultation duration distribution ───────────────────────────────
    duration_buckets = [
        {"range": "0-10 min", "min": 0, "max": 10, "count": 0},
        {"range": "10-20 min", "min": 10, "max": 20, "count": 0},
        {"range": "20-30 min", "min": 20, "max": 30, "count": 0},
        {"range": "30-45 min", "min": 30, "max": 45, "count": 0},
        {"range": "45+ min", "min": 45, "max": 999, "count": 0},
    ]
    for p in all_patients:
        dur = p.get("actual_duration") or p.get("predicted_duration")
        if dur is not None:
            for bucket in duration_buckets:
                if bucket["min"] <= dur < bucket["max"]:
                    bucket["count"] += 1
                    break
    consultation_duration_distribution = [
        {"range": b["range"], "count": b["count"]} for b in duration_buckets
    ]

    # ── Prediction accuracy breakdown ────────────────────────────────────
    paired = [
        p
        for p in all_patients
        if p.get("predicted_duration") is not None
        and p.get("actual_duration") is not None
        and p["actual_duration"] > 0
    ]
    if paired:
        errors = [
            abs(p["predicted_duration"] - p["actual_duration"]) / p["actual_duration"]
            for p in paired
        ]
        mape = sum(errors) / len(errors)
        mae = sum(
            abs(p["predicted_duration"] - p["actual_duration"]) for p in paired
        ) / len(paired)
        accuracy_pct = max(0, (1 - mape) * 100)
        prediction_accuracy = {
            "total_predictions": len(paired),
            "mape": round(mape * 100, 2),
            "mae_minutes": round(mae, 2),
            "accuracy_percent": round(accuracy_pct, 1),
        }
    else:
        prediction_accuracy = {
            "total_predictions": 0,
            "mape": 0,
            "mae_minutes": 0,
            "accuracy_percent": 0,
        }

    return AnalyticsResponse(
        avg_wait_by_department=avg_wait_by_department,
        doctor_utilization=doctor_utilization,
        emergency_stats=emergency_stats,
        late_arrival_stats=late_arrival_stats,
        hourly_patient_flow=hourly_patient_flow,
        severity_distribution=severity_distribution,
        department_distribution=department_distribution,
        consultation_duration_distribution=consultation_duration_distribution,
        prediction_accuracy=prediction_accuracy,
    )


# ─── POST /api/reset ────────────────────────────────────────────────────────

@app.post("/api/reset")
async def reset_system() -> dict:
    """Reset all patients and doctor stats (demo purposes)."""
    db.reset_database()
    return {"message": "System reset successfully. All patients cleared."}


# ─── Health check ────────────────────────────────────────────────────────────

@app.get("/api/health")
async def health_check() -> dict:
    """Quick health check."""
    return {
        "status": "healthy",
        "ml_model_loaded": _predictor is not None,
        "timestamp": datetime.now().isoformat(),
    }
