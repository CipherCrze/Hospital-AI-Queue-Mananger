"""
Queue Optimization Engine for the Hospital AI Queue Optimizer.

This is the CORE INTELLIGENCE of the system. It implements a hybrid priority
algorithm combining:
  - Emergency escalation (absolute priority)
  - Severity-based weighting
  - Wait-time aging (fairness)
  - Shortest Job First (SJF) component for throughput
  - Late arrival penalty
  - Appointment time factor

The optimizer also handles emergency insertions, late arrivals, and
arrival time suggestions.
"""

from datetime import datetime, timedelta
from typing import List, Dict, Tuple, Optional


# ─── Encoding Maps (must match ML feature encoding) ─────────────────────────

DEPARTMENT_MAP: Dict[str, int] = {
    'General Medicine': 0, 'Cardiology': 1, 'Orthopedics': 2,
    'Pediatrics': 3, 'Dermatology': 4, 'ENT': 5,
    'Ophthalmology': 6, 'Gynecology': 7
}

GENDER_MAP: Dict[str, int] = {'Male': 0, 'Female': 1}

VISIT_TYPE_MAP: Dict[str, int] = {'New': 0, 'Follow-up': 1, 'Emergency': 2}


# ─── Priority Scoring ───────────────────────────────────────────────────────

def calculate_priority_score(patient: dict) -> float:
    """
    Calculate priority score. HIGHER = more urgent = goes first.

    Weights:
    - Emergency:                  +1000
    - Severity (1-5):             severity * 50
    - Wait time bonus:            minutes_waiting * 2
    - Short consultation bonus:   (30 - predicted_duration) * 1.5  (SJF)
    - Late arrival penalty:       -30
    - Appointment time factor:    earlier appointments get slight boost
    """
    score: float = 0.0

    # Emergency is highest priority
    if patient.get('is_emergency'):
        score += 1000

    # Severity weight
    score += patient.get('severity', 1) * 50

    # Wait time aging – patients who waited longer get priority boost
    if patient.get('arrival_time'):
        try:
            arrival = datetime.fromisoformat(patient['arrival_time'])
            waited = (datetime.now() - arrival).total_seconds() / 60
            score += max(0, waited) * 2
        except (ValueError, TypeError):
            pass

    # Shortest Job First component – shorter consultations get a boost
    predicted = patient.get('predicted_duration', 15)
    if predicted is None:
        predicted = 15
    score += max(0, (30 - predicted)) * 1.5

    # Late arrival penalty
    if patient.get('is_late_arrival'):
        score -= 30

    # Appointment time factor
    if patient.get('appointment_time'):
        try:
            appt = datetime.fromisoformat(patient['appointment_time'])
            # Earlier appointments get slight priority
            minutes_from_start = (appt.hour - 8) * 60 + appt.minute
            score += max(0, (540 - minutes_from_start)) * 0.1
        except (ValueError, TypeError):
            pass

    return round(score, 2)


# ─── Queue Optimization ─────────────────────────────────────────────────────

def optimize_queue(patients: List[dict]) -> List[dict]:
    """Sort patients by priority score (highest first) and assign positions."""
    for p in patients:
        p['priority_score'] = calculate_priority_score(p)

    sorted_patients = sorted(
        patients, key=lambda x: x['priority_score'], reverse=True
    )

    # Calculate expected wait times
    cumulative_wait: float = 0.0
    for i, p in enumerate(sorted_patients):
        p['queue_position'] = i + 1
        p['predicted_wait_time'] = round(cumulative_wait, 1)
        cumulative_wait += p.get('predicted_duration', 15) or 15

    return sorted_patients


# ─── Emergency Handling ──────────────────────────────────────────────────────

def handle_emergency_insertion(
    emergency_patient: dict,
    queue: List[dict],
) -> Tuple[List[dict], List[dict]]:
    """
    Insert emergency patient into optimal position.
    Returns (updated_queue, notifications).
    """
    emergency_patient['is_emergency'] = True
    emergency_patient['priority_score'] = calculate_priority_score(emergency_patient)

    # Find insertion point – after current emergencies with higher score
    insert_pos = 0
    for i, p in enumerate(queue):
        if p.get('is_emergency') and p.get('priority_score', 0) >= emergency_patient['priority_score']:
            insert_pos = i + 1
        else:
            break

    queue.insert(insert_pos, emergency_patient)

    # Recalculate wait times for everyone after insertion
    notifications: List[dict] = []
    cumulative_wait: float = 0.0
    for i, p in enumerate(queue):
        old_wait = p.get('predicted_wait_time', 0)
        p['queue_position'] = i + 1
        p['predicted_wait_time'] = round(cumulative_wait, 1)
        cumulative_wait += p.get('predicted_duration', 15) or 15

        if i > insert_pos and abs(p['predicted_wait_time'] - (old_wait or 0)) > 0.5:
            notifications.append({
                'patient_id': p.get('id'),
                'patient_name': p.get('name'),
                'message': (
                    f"Queue updated: your new estimated wait is "
                    f"{p['predicted_wait_time']:.0f} minutes"
                ),
                'type': 'queue_update',
            })

    return queue, notifications


# ─── Late Arrival Handling ───────────────────────────────────────────────────

def handle_late_arrival(
    patient_id: int,
    queue: List[dict],
) -> Tuple[List[dict], dict, List[dict]]:
    """
    Handle a late-arriving patient: remove from current position,
    find best new slot, recalculate queue.
    Returns (updated_queue, updated_patient, notifications).
    """
    late_patient: Optional[dict] = None
    remaining: List[dict] = []

    for p in queue:
        if p.get('id') == patient_id:
            late_patient = p
        else:
            remaining.append(p)

    if not late_patient:
        return queue, {}, []

    late_patient['is_late_arrival'] = True
    late_patient['arrival_time'] = datetime.now().isoformat()
    late_patient['priority_score'] = calculate_priority_score(late_patient)

    # Re-insert with updated priority
    remaining.append(late_patient)
    updated_queue = optimize_queue(remaining)

    notifications: List[dict] = [{
        'patient_id': late_patient.get('id'),
        'patient_name': late_patient.get('name'),
        'message': (
            f"Late arrival processed. New queue position: "
            f"{late_patient.get('queue_position')}"
        ),
        'type': 'late_arrival',
    }]

    return updated_queue, late_patient, notifications


# ─── Arrival Time Suggestion ────────────────────────────────────────────────

def suggest_arrival_time(
    queue: List[dict],
    doctor_id: int,
    predicted_duration: float,
) -> str:
    """Suggest optimal arrival time based on current queue state."""
    doctor_queue = [p for p in queue if p.get('doctor_id') == doctor_id]

    if not doctor_queue:
        return datetime.now().strftime('%I:%M %p')

    total_time = sum(p.get('predicted_duration', 15) or 15 for p in doctor_queue)
    suggested = datetime.now() + timedelta(minutes=max(0, total_time - 15))

    return suggested.strftime('%I:%M %p')


# ─── Feature Conversion ─────────────────────────────────────────────────────

def get_feature_dict(patient: dict) -> dict:
    """Convert patient dict to ML feature dict for the DurationPredictor."""
    now = datetime.now()
    symptoms = patient.get('symptoms', '')
    symptoms_count = (
        len([s for s in symptoms.split(',') if s.strip()]) if symptoms else 1
    )

    return {
        'age': patient.get('age', 30),
        'gender': GENDER_MAP.get(patient.get('gender', 'Male'), 0),
        'department': DEPARTMENT_MAP.get(
            patient.get('department', 'General Medicine'), 0
        ),
        'visit_type': VISIT_TYPE_MAP.get(
            patient.get('visit_type', 'New'), 0
        ),
        'severity': patient.get('severity', 1),
        'previous_visits': patient.get('previous_visits', 0),
        'symptoms_count': symptoms_count,
        'doctor_id': patient.get('doctor_id', 0),
        'day_of_week': now.weekday(),
        'hour': now.hour if 8 <= now.hour <= 17 else 10,
        'is_late_arrival': 1 if patient.get('is_late_arrival') else 0,
        'is_emergency': 1 if patient.get('is_emergency') else 0,
    }
