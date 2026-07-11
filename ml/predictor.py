"""
Prediction interface for the Hospital AI Queue Optimizer.

Provides the DurationPredictor class that loads the trained model and scaler,
and exposes a predict() method for the backend API to call.
"""

import joblib
import numpy as np
import os
import json


class DurationPredictor:
    """Predicts consultation duration in minutes using the trained ML model."""

    def __init__(self):
        base = os.path.dirname(os.path.abspath(__file__))
        self.model = joblib.load(os.path.join(base, "models", "best_model.pkl"))
        self.scaler = joblib.load(os.path.join(base, "models", "scaler.pkl"))
        with open(os.path.join(base, "models", "metrics.json")) as f:
            self.metrics = json.load(f)
        self.feature_names = self.metrics["feature_names"]

    def predict(self, features: dict) -> float:
        """Predict consultation duration in minutes.

        Args:
            features: Dictionary containing:
                age, gender, department, visit_type, severity,
                previous_visits, symptoms_count, doctor_id,
                day_of_week, hour, is_late_arrival, is_emergency

        Returns:
            Predicted duration in minutes, clipped to [3, 45] and rounded to 1 decimal.
        """
        arr = np.array([[features[f] for f in self.feature_names]])
        arr_scaled = self.scaler.transform(arr)
        prediction = self.model.predict(arr_scaled)[0]
        return round(max(3, min(45, prediction)), 1)

    def get_metrics(self) -> dict:
        """Return the training metrics for all models."""
        return self.metrics
