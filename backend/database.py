"""
SQLite database layer for the Hospital AI Queue Optimizer.

Manages the hospital.db database with tables for doctors and patients.
Provides CRUD helpers and seeds 10 default doctors on first run.
"""

import sqlite3
import os
from typing import Optional, List, Dict, Any
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "hospital.db")

# ─── Seed Data ───────────────────────────────────────────────────────────────

SEED_DOCTORS: List[Dict[str, Any]] = [
    {"id": 1,  "name": "Dr. Sharma", "department": "General Medicine"},
    {"id": 2,  "name": "Dr. Patel",  "department": "Cardiology"},
    {"id": 3,  "name": "Dr. Gupta",  "department": "Orthopedics"},
    {"id": 4,  "name": "Dr. Reddy",  "department": "Pediatrics"},
    {"id": 5,  "name": "Dr. Kumar",  "department": "Dermatology"},
    {"id": 6,  "name": "Dr. Singh",  "department": "ENT"},
    {"id": 7,  "name": "Dr. Verma",  "department": "Ophthalmology"},
    {"id": 8,  "name": "Dr. Iyer",   "department": "Gynecology"},
    {"id": 9,  "name": "Dr. Nair",   "department": "General Medicine"},
    {"id": 10, "name": "Dr. Joshi",  "department": "Cardiology"},
]


# ─── Connection Helper ──────────────────────────────────────────────────────

def get_db() -> sqlite3.Connection:
    """Return a new SQLite connection with Row factory enabled."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


# ─── Initialization ─────────────────────────────────────────────────────────

def init_db() -> None:
    """Create tables if they don't exist and seed doctors."""
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS doctors (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            department TEXT NOT NULL,
            is_available INTEGER DEFAULT 1,
            current_patient_id INTEGER,
            patients_seen_today INTEGER DEFAULT 0,
            total_idle_time REAL DEFAULT 0
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS patients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            age INTEGER NOT NULL,
            gender TEXT NOT NULL,
            department TEXT NOT NULL,
            visit_type TEXT NOT NULL,
            severity INTEGER NOT NULL,
            symptoms TEXT,
            symptoms_count INTEGER DEFAULT 1,
            doctor_id INTEGER,
            appointment_time TEXT,
            arrival_time TEXT,
            predicted_duration REAL,
            actual_duration REAL,
            predicted_wait_time REAL,
            status TEXT DEFAULT 'waiting',
            priority_score REAL DEFAULT 0,
            queue_position INTEGER,
            is_late_arrival INTEGER DEFAULT 0,
            is_emergency INTEGER DEFAULT 0,
            previous_visits INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()

    # Seed doctors if the table is empty
    existing = cursor.execute("SELECT COUNT(*) FROM doctors").fetchone()[0]
    if existing == 0:
        for doc in SEED_DOCTORS:
            cursor.execute(
                "INSERT INTO doctors (id, name, department) VALUES (?, ?, ?)",
                (doc["id"], doc["name"], doc["department"]),
            )
        conn.commit()

    conn.close()


# ─── Patient Helpers ─────────────────────────────────────────────────────────

def _row_to_dict(row: sqlite3.Row) -> Dict[str, Any]:
    """Convert a sqlite3.Row to a plain dict."""
    return dict(row)


def add_patient(patient_data: Dict[str, Any]) -> Dict[str, Any]:
    """Insert a new patient and return the full row as a dict."""
    conn = get_db()
    cursor = conn.cursor()

    symptoms = patient_data.get("symptoms", "")
    symptoms_count = (
        len([s for s in symptoms.split(",") if s.strip()]) if symptoms else 1
    )

    arrival = patient_data.get("arrival_time") or datetime.now().isoformat()

    cursor.execute(
        """
        INSERT INTO patients (
            name, age, gender, department, visit_type, severity,
            symptoms, symptoms_count, doctor_id, appointment_time,
            arrival_time, predicted_duration, predicted_wait_time,
            status, priority_score, queue_position,
            is_late_arrival, is_emergency, previous_visits
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            patient_data["name"],
            patient_data["age"],
            patient_data["gender"],
            patient_data["department"],
            patient_data["visit_type"],
            patient_data["severity"],
            symptoms,
            symptoms_count,
            patient_data.get("doctor_id", 0),
            patient_data.get("appointment_time", ""),
            arrival,
            patient_data.get("predicted_duration"),
            patient_data.get("predicted_wait_time"),
            patient_data.get("status", "waiting"),
            patient_data.get("priority_score", 0),
            patient_data.get("queue_position"),
            1 if patient_data.get("is_late_arrival") else 0,
            1 if patient_data.get("is_emergency") else 0,
            patient_data.get("previous_visits", 0),
        ),
    )
    conn.commit()

    patient_id = cursor.lastrowid
    row = cursor.execute(
        "SELECT * FROM patients WHERE id = ?", (patient_id,)
    ).fetchone()
    conn.close()

    return _row_to_dict(row)


def get_patient(patient_id: int) -> Optional[Dict[str, Any]]:
    """Fetch a single patient by ID."""
    conn = get_db()
    row = conn.execute(
        "SELECT * FROM patients WHERE id = ?", (patient_id,)
    ).fetchone()
    conn.close()
    return _row_to_dict(row) if row else None


def get_patients_by_status(status: str) -> List[Dict[str, Any]]:
    """Fetch all patients with a given status, ordered by created_at."""
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM patients WHERE status = ? ORDER BY created_at",
        (status,),
    ).fetchall()
    conn.close()
    return [_row_to_dict(r) for r in rows]


def get_all_patients() -> List[Dict[str, Any]]:
    """Fetch every patient row."""
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM patients ORDER BY created_at DESC"
    ).fetchall()
    conn.close()
    return [_row_to_dict(r) for r in rows]


def update_patient(patient_id: int, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Update arbitrary columns on a patient row."""
    if not updates:
        return get_patient(patient_id)

    set_clauses = ", ".join(f"{k} = ?" for k in updates)
    values = list(updates.values()) + [patient_id]

    conn = get_db()
    conn.execute(
        f"UPDATE patients SET {set_clauses} WHERE id = ?", values
    )
    conn.commit()
    row = conn.execute(
        "SELECT * FROM patients WHERE id = ?", (patient_id,)
    ).fetchone()
    conn.close()
    return _row_to_dict(row) if row else None


def get_waiting_patients() -> List[Dict[str, Any]]:
    """Shortcut for all waiting patients."""
    return get_patients_by_status("waiting")


def get_in_consultation_patients() -> List[Dict[str, Any]]:
    """Shortcut for all patients currently in consultation."""
    return get_patients_by_status("in_consultation")


# ─── Doctor Helpers ──────────────────────────────────────────────────────────

def get_all_doctors() -> List[Dict[str, Any]]:
    """Fetch all doctor rows."""
    conn = get_db()
    rows = conn.execute("SELECT * FROM doctors ORDER BY id").fetchall()
    conn.close()
    return [_row_to_dict(r) for r in rows]


def get_doctor(doctor_id: int) -> Optional[Dict[str, Any]]:
    """Fetch a single doctor by ID."""
    conn = get_db()
    row = conn.execute(
        "SELECT * FROM doctors WHERE id = ?", (doctor_id,)
    ).fetchone()
    conn.close()
    return _row_to_dict(row) if row else None


def update_doctor(doctor_id: int, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Update arbitrary columns on a doctor row."""
    if not updates:
        return get_doctor(doctor_id)

    set_clauses = ", ".join(f"{k} = ?" for k in updates)
    values = list(updates.values()) + [doctor_id]

    conn = get_db()
    conn.execute(
        f"UPDATE doctors SET {set_clauses} WHERE id = ?", values
    )
    conn.commit()
    row = conn.execute(
        "SELECT * FROM doctors WHERE id = ?", (doctor_id,)
    ).fetchone()
    conn.close()
    return _row_to_dict(row) if row else None


def get_doctor_queue(doctor_id: int) -> List[Dict[str, Any]]:
    """Get all waiting patients assigned to a specific doctor."""
    conn = get_db()
    rows = conn.execute(
        """SELECT * FROM patients
           WHERE doctor_id = ? AND status = 'waiting'
           ORDER BY priority_score DESC, created_at""",
        (doctor_id,),
    ).fetchall()
    conn.close()
    return [_row_to_dict(r) for r in rows]


def get_doctor_current_patient(doctor_id: int) -> Optional[Dict[str, Any]]:
    """Get the patient currently in consultation with a doctor."""
    conn = get_db()
    row = conn.execute(
        """SELECT * FROM patients
           WHERE doctor_id = ? AND status = 'in_consultation'
           ORDER BY created_at DESC LIMIT 1""",
        (doctor_id,),
    ).fetchone()
    conn.close()
    return _row_to_dict(row) if row else None


# ─── Aggregate Queries ───────────────────────────────────────────────────────

def count_patients_by_status() -> Dict[str, int]:
    """Return counts keyed by status."""
    conn = get_db()
    rows = conn.execute(
        "SELECT status, COUNT(*) as cnt FROM patients GROUP BY status"
    ).fetchall()
    conn.close()
    return {r["status"]: r["cnt"] for r in rows}


def count_emergencies_today() -> int:
    """Count emergency patients created today."""
    today = datetime.now().strftime("%Y-%m-%d")
    conn = get_db()
    row = conn.execute(
        "SELECT COUNT(*) as cnt FROM patients WHERE is_emergency = 1 AND created_at LIKE ?",
        (f"{today}%",),
    ).fetchone()
    conn.close()
    return row["cnt"] if row else 0


def count_late_arrivals_today() -> int:
    """Count late-arrival patients created today."""
    today = datetime.now().strftime("%Y-%m-%d")
    conn = get_db()
    row = conn.execute(
        "SELECT COUNT(*) as cnt FROM patients WHERE is_late_arrival = 1 AND created_at LIKE ?",
        (f"{today}%",),
    ).fetchone()
    conn.close()
    return row["cnt"] if row else 0


def get_avg_wait_time() -> float:
    """Average predicted_wait_time across all patients that have one."""
    conn = get_db()
    row = conn.execute(
        "SELECT AVG(predicted_wait_time) as avg_wt FROM patients WHERE predicted_wait_time IS NOT NULL"
    ).fetchone()
    conn.close()
    val = row["avg_wt"] if row else None
    return round(val, 1) if val else 0.0


def get_avg_consultation_time() -> float:
    """Average actual_duration for completed patients."""
    conn = get_db()
    row = conn.execute(
        "SELECT AVG(actual_duration) as avg_ct FROM patients WHERE actual_duration IS NOT NULL"
    ).fetchone()
    conn.close()
    val = row["avg_ct"] if row else None
    return round(val, 1) if val else 0.0


def get_prediction_accuracy() -> float:
    """
    Compute prediction accuracy as 1 - MAPE for patients with both
    predicted and actual durations. Returns percentage (0-100).
    """
    conn = get_db()
    rows = conn.execute(
        """SELECT predicted_duration, actual_duration FROM patients
           WHERE predicted_duration IS NOT NULL
             AND actual_duration IS NOT NULL
             AND actual_duration > 0"""
    ).fetchall()
    conn.close()

    if not rows:
        return 0.0

    total_error = sum(
        abs(r["predicted_duration"] - r["actual_duration"]) / r["actual_duration"]
        for r in rows
    )
    mape = total_error / len(rows)
    accuracy = max(0.0, (1 - mape) * 100)
    return round(accuracy, 1)


# ─── Reset (Demo) ───────────────────────────────────────────────────────────

def reset_database() -> None:
    """Delete all patients and reset doctor stats. Used for demos."""
    conn = get_db()
    conn.execute("DELETE FROM patients")
    conn.execute(
        """UPDATE doctors SET
            is_available = 1,
            current_patient_id = NULL,
            patients_seen_today = 0,
            total_idle_time = 0"""
    )
    conn.commit()
    conn.close()
