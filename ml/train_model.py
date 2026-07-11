"""
Train and compare regression models for consultation duration prediction.

Trains RandomForest, LinearRegression, and GradientBoosting regressors.
Selects the best model by lowest MAE and saves it along with the scaler
and metrics to the models/ directory.
"""

import pandas as pd
import numpy as np
import json
import os
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# --- Paths ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "data", "hospital_visits.csv")
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)

# --- 1. Load data ---
print("Loading data...")
df = pd.read_csv(DATA_PATH)
print(f"Loaded {len(df)} records with {df.shape[1]} columns.")

# --- 2. Prepare features and target ---
feature_names = [
    "age", "gender", "department", "visit_type", "severity",
    "previous_visits", "symptoms_count", "doctor_id",
    "day_of_week", "hour", "is_late_arrival", "is_emergency"
]

X = df[feature_names].values
y = df["consultation_duration"].values

print(f"Features: {feature_names}")
print(f"Target: consultation_duration")
print(f"X shape: {X.shape}, y shape: {y.shape}")

# --- 3. Scale features ---
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# --- 4. Train/test split ---
X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y, test_size=0.2, random_state=42
)
print(f"\nTrain size: {X_train.shape[0]}, Test size: {X_test.shape[0]}")

# --- 5. Define models ---
models = {
    "RandomForest": RandomForestRegressor(n_estimators=100, random_state=42),
    "LinearRegression": LinearRegression(),
    "GradientBoosting": GradientBoostingRegressor(n_estimators=100, random_state=42),
}

# --- 6. Train and evaluate ---
results = {}
trained_models = {}

print("\n" + "=" * 70)
print(f"{'Model':<22} {'MAE':>10} {'RMSE':>10} {'R²':>10}")
print("=" * 70)

for name, model in models.items():
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)

    mae = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2 = r2_score(y_test, y_pred)

    results[name] = {
        "mae": round(float(mae), 4),
        "rmse": round(float(rmse), 4),
        "r2": round(float(r2), 4),
    }
    trained_models[name] = model

    print(f"{name:<22} {mae:>10.4f} {rmse:>10.4f} {r2:>10.4f}")

print("=" * 70)

# --- 7. Select best model (lowest MAE) ---
best_name = min(results, key=lambda k: results[k]["mae"])
best_model = trained_models[best_name]

print(f"\nBest model: {best_name} (MAE = {results[best_name]['mae']:.4f})")

# --- 8. Save artifacts ---
# Best model
model_path = os.path.join(MODELS_DIR, "best_model.pkl")
joblib.dump(best_model, model_path)
print(f"Saved best model to: {model_path}")

# Scaler
scaler_path = os.path.join(MODELS_DIR, "scaler.pkl")
joblib.dump(scaler, scaler_path)
print(f"Saved scaler to: {scaler_path}")

# Metrics JSON
metrics = {
    "models": results,
    "best_model": best_name,
    "feature_names": feature_names,
}

metrics_path = os.path.join(MODELS_DIR, "metrics.json")
with open(metrics_path, "w") as f:
    json.dump(metrics, f, indent=2)
print(f"Saved metrics to: {metrics_path}")

print("\nTraining complete!")
