"""
Pydantic v2 models for the Hospital AI Queue Optimizer.

Defines request/response schemas for all API endpoints including
patient management, predictions, doctor status, dashboard KPIs, and analytics.
"""

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class PatientCreate(BaseModel):
    """Schema for creating a new patient in the queue."""
    name: str
    age: int
    gender: str  # Male/Female
    department: str
    visit_type: str  # New/Follow-up/Emergency
    severity: int  # 1-5
    symptoms: str = ""
    doctor_id: int = 0
    appointment_time: str = ""
    arrival_time: str = ""
    previous_visits: int = 0
    is_late_arrival: bool = False
    is_emergency: bool = False


class PatientResponse(BaseModel):
    """Full patient response including predictions and queue info."""
    id: int
    name: str
    age: int
    gender: str
    department: str
    visit_type: str
    severity: int
    symptoms: str
    doctor_id: int
    appointment_time: str
    arrival_time: str
    predicted_duration: Optional[float] = None
    predicted_wait_time: Optional[float] = None
    status: str
    priority_score: float
    queue_position: Optional[int] = None
    is_late_arrival: bool
    is_emergency: bool
    previous_visits: int
    created_at: str


class PredictionRequest(BaseModel):
    """Schema for standalone ML prediction requests."""
    age: int
    gender: str
    department: str
    visit_type: str
    severity: int
    symptoms_count: int = 1
    doctor_id: int = 0
    previous_visits: int = 0
    is_late_arrival: bool = False
    is_emergency: bool = False


class PredictionResponse(BaseModel):
    """ML prediction result with confidence and model metadata."""
    predicted_duration: float
    confidence: str
    model_name: str
    model_metrics: dict


class DoctorResponse(BaseModel):
    """Doctor status including current patient, next patient, and full queue."""
    id: int
    name: str
    department: str
    is_available: bool
    current_patient: Optional[PatientResponse] = None
    next_patient: Optional[PatientResponse] = None
    queue: List[PatientResponse] = []
    patients_seen_today: int
    expected_finish_time: Optional[str] = None
    total_idle_time: float = 0


class DashboardResponse(BaseModel):
    """Aggregated dashboard KPIs."""
    total_patients: int
    patients_waiting: int
    patients_in_consultation: int
    patients_completed: int
    avg_wait_time: float
    avg_consultation_time: float
    doctors_available: int
    total_doctors: int
    emergencies_today: int
    late_arrivals_today: int
    prediction_accuracy: float


class AnalyticsResponse(BaseModel):
    """Detailed analytics data for charts and reports."""
    avg_wait_by_department: dict
    doctor_utilization: List[dict]
    emergency_stats: dict
    late_arrival_stats: dict
    hourly_patient_flow: List[dict]
    severity_distribution: dict
    department_distribution: dict
    consultation_duration_distribution: List[dict]
    prediction_accuracy: dict
