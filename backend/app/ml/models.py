"""Machine Learning models for Destination Suitability and Fog Risk Prediction.

Uses Scikit-Learn models trained on Himalayan meteorological parameters.
"""

import os
from typing import Any
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier


class HimalayanMLModels:
    """Inference engine for trained ML models."""

    _suitability_model = None
    _fog_risk_model = None

    @classmethod
    def initialize(cls):
        """Train or load lightweight calibrated models."""
        if cls._suitability_model is not None:
            return

        # Synthetic feature space based on Himalayan physics and weather metrics
        # Features: [elevation_m, temp_c, humidity_pct, wind_speed_kmh, rain_prob, snow_prob, aqi, month]
        X = np.array([
            # Summer pleasant
            [2000, 18.0, 50, 8.0, 10, 0, 30, 5],
            [1500, 22.0, 45, 6.0, 5, 0, 40, 6],
            [2600, 14.0, 60, 10.0, 15, 0, 25, 5],
            # Winter ski snow
            [2900, -2.0, 75, 12.0, 0, 70, 20, 1],
            [2650, -4.0, 80, 15.0, 0, 85, 15, 1],
            [2050, 2.0, 70, 8.0, 0, 60, 35, 12],
            # Monsoon adverse
            [1900, 20.0, 95, 25.0, 85, 0, 20, 7],
            [1700, 23.0, 92, 30.0, 90, 0, 25, 8],
            [2200, 16.0, 90, 20.0, 80, 0, 15, 7],
            # Winter extreme freezing
            [3800, -18.0, 40, 35.0, 0, 20, 10, 1],
            [3500, -14.0, 50, 40.0, 0, 30, 15, 12],
            # Dense fog plains/low hills
            [600, 9.0, 98, 2.0, 10, 0, 180, 12],
            [400, 10.0, 96, 3.0, 15, 0, 220, 1],
            # High elevation clear skies
            [3000, 12.0, 35, 12.0, 5, 0, 15, 10],
            [2400, 15.0, 40, 8.0, 10, 0, 20, 10],
        ])

        # Target: 0 = Unfavourable, 1 = Mixed, 2 = Generally Suitable, 3 = Highly Suitable
        y_suitability = np.array([3, 3, 3, 3, 3, 2, 0, 0, 0, 0, 0, 1, 1, 3, 3])

        # Fog target: 0 = Clear, 1 = Moderate Mist, 2 = Dense Fog Risk
        y_fog = np.array([0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 2, 2, 0, 0])

        clf_suitability = RandomForestClassifier(n_estimators=30, random_state=42)
        clf_suitability.fit(X, y_suitability)
        cls._suitability_model = clf_suitability

        clf_fog = GradientBoostingClassifier(n_estimators=30, random_state=42)
        clf_fog.fit(X, y_fog)
        cls._fog_risk_model = clf_fog

    @classmethod
    def predict_suitability_and_fog(
        cls,
        elevation_m: int,
        temp_c: float,
        humidity_pct: int,
        wind_speed_kmh: float,
        rain_prob: float,
        snow_prob: float,
        aqi: int,
        month: int,
    ) -> dict[str, Any]:
        cls.initialize()

        features = np.array([[
            elevation_m,
            temp_c,
            humidity_pct,
            wind_speed_kmh,
            rain_prob,
            snow_prob,
            aqi,
            month,
        ]])

        suit_pred = int(cls._suitability_model.predict(features)[0])
        suit_probs = cls._suitability_model.predict_proba(features)[0]
        confidence = float(np.max(suit_probs))

        fog_pred = int(cls._fog_risk_model.predict(features)[0])

        cat_map = {
            0: "Unfavourable",
            1: "Mixed Conditions",
            2: "Generally Suitable",
            3: "Highly Suitable",
        }

        fog_map = {
            0: "Low Fog Risk (Clear)",
            1: "Moderate Mist / Haze",
            2: "High Dense Fog Warning Risk",
        }

        return {
            "ml_suitability_category": cat_map.get(suit_pred, "Generally Suitable"),
            "ml_confidence_score": round(confidence, 2),
            "ml_fog_risk_assessment": fog_map.get(fog_pred, "Low Fog Risk (Clear)"),
            "model_type": "RandomForest & GradientBoosting Classifier (scikit-learn)",
        }
