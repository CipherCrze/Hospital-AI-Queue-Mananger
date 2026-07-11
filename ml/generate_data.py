"""
Generate synthetic hospital visit data for the AI Queue Optimizer.

Creates 10,000 realistic hospital visit records with consultation durations
that correlate logically with patient features (severity, age, department, etc.).
Output: data/hospital_visits.csv
"""

import numpy as np
import pandas as pd
import os

# Reproducibility
np.random.seed(42)

N = 10_000

# --- Generate features ---

patient_id = np.arange(1, N + 1)

# Age: normal distribution centered around 45, clipped to [1, 95]
age = np.random.normal(loc=45, scale=18, size=N).astype(int)
age = np.clip(age, 1, 95)

# Gender: roughly 50/50
gender = np.random.binomial(1, 0.5, size=N)

# Department (0-7): weighted distribution — General Medicine most common
dept_probs = [0.25, 0.12, 0.10, 0.12, 0.10, 0.08, 0.08, 0.15]
department = np.random.choice(8, size=N, p=dept_probs)

# Visit type: New=0 (40%), Follow-up=1 (45%), Emergency=2 (15%)
visit_type = np.random.choice(3, size=N, p=[0.40, 0.45, 0.15])

# Severity (1-5): weighted toward lower severity
sev_probs = [0.30, 0.30, 0.20, 0.12, 0.08]
severity = np.random.choice([1, 2, 3, 4, 5], size=N, p=sev_probs)

# Previous visits (0-20): geometric-like distribution
previous_visits = np.random.geometric(p=0.25, size=N) - 1
previous_visits = np.clip(previous_visits, 0, 20)

# Symptoms count (1-10)
symptoms_count = np.random.randint(1, 11, size=N)

# Doctor ID (0-9)
doctor_id = np.random.randint(0, 10, size=N)

# Day of week (0=Monday to 6=Sunday)
day_of_week = np.random.randint(0, 7, size=N)

# Hour (8-17, working hours)
hour = np.random.randint(8, 18, size=N)

# Is late arrival (~15% probability)
is_late_arrival = np.random.binomial(1, 0.15, size=N)

# Is emergency (~8% probability)
is_emergency = np.random.binomial(1, 0.08, size=N)

# --- Generate target: consultation_duration ---

# Base duration: uniform 8-12 minutes
base_duration = np.random.uniform(8, 12, size=N)

# Severity contribution: severity * uniform(2, 3)
severity_add = severity * np.random.uniform(2, 3, size=N)

# Emergency adds 5-10 minutes
emergency_add = is_emergency * np.random.uniform(5, 10, size=N)

# Older patients (>60): +3-5 minutes
older_add = (age > 60).astype(float) * np.random.uniform(3, 5, size=N)

# Pediatrics (age <12): +2-4 minutes
pediatric_add = (age < 12).astype(float) * np.random.uniform(2, 4, size=N)

# More symptoms: +0.5 per symptom
symptoms_add = symptoms_count * 0.5

# Follow-up visits: -2-3 minutes (shorter)
followup_sub = (visit_type == 1).astype(float) * np.random.uniform(2, 3, size=N)

# Cardiology (1) and Orthopedics (2): +3-5 minutes (complex)
complex_dept_add = np.isin(department, [1, 2]).astype(float) * np.random.uniform(3, 5, size=N)

# Random noise
noise = np.random.normal(0, 2, size=N)

# Compute consultation duration
consultation_duration = (
    base_duration
    + severity_add
    + emergency_add
    + older_add
    + pediatric_add
    + symptoms_add
    - followup_sub
    + complex_dept_add
    + noise
)

# Clip to [3, 45] minutes
consultation_duration = np.clip(consultation_duration, 3, 45)
consultation_duration = np.round(consultation_duration, 1)

# --- Build DataFrame ---

df = pd.DataFrame({
    "patient_id": patient_id,
    "age": age,
    "gender": gender,
    "department": department,
    "visit_type": visit_type,
    "severity": severity,
    "previous_visits": previous_visits,
    "symptoms_count": symptoms_count,
    "doctor_id": doctor_id,
    "day_of_week": day_of_week,
    "hour": hour,
    "is_late_arrival": is_late_arrival,
    "is_emergency": is_emergency,
    "consultation_duration": consultation_duration,
})

# --- Save to CSV ---

output_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
os.makedirs(output_dir, exist_ok=True)
output_path = os.path.join(output_dir, "hospital_visits.csv")

df.to_csv(output_path, index=False)

print(f"Generated {len(df)} hospital visit records.")
print(f"Saved to: {output_path}")
print(f"\nDataset shape: {df.shape}")
print(f"\nConsultation duration stats:")
print(df["consultation_duration"].describe())
print(f"\nFirst 5 rows:")
print(df.head())
