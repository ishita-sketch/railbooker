"""
Trains the AI Delay Prediction model:
  - A point-estimate GradientBoostingRegressor (predicted delay in minutes)
  - Two quantile GradientBoostingRegressors (10th/90th percentile) so the
    served API can report a confidence interval, not just a single number.

Saves everything the serving code needs (pipeline + models + feature names +
metrics) into one artifact: models/delay_model.joblib.

Run: python training/train_delay_model.py (after generate_delay_data.py)
"""

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

NUMERIC_FEATURES = [
    "distance_km",
    "day_of_week",
    "month",
    "departure_hour",
    "historical_avg_delay",
    "is_festival_period",
    "is_monsoon",
    "is_weekend",
    "is_night_departure",
]
CATEGORICAL_FEATURES = ["train_type"]
TARGET = "delay_minutes"


def build_pipeline(estimator) -> Pipeline:
    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
            ("num", "passthrough", NUMERIC_FEATURES),
        ]
    )
    return Pipeline(steps=[("preprocess", preprocessor), ("model", estimator)])


def main() -> None:
    df = pd.read_csv("training/data/delay_training_data.csv")
    X = df[CATEGORICAL_FEATURES + NUMERIC_FEATURES]
    y = df[TARGET]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    point_model = build_pipeline(
        GradientBoostingRegressor(n_estimators=200, max_depth=3, learning_rate=0.08, random_state=42)
    )
    point_model.fit(X_train, y_train)
    preds = point_model.predict(X_test)
    mae = mean_absolute_error(y_test, preds)
    r2 = r2_score(y_test, preds)

    lower_model = build_pipeline(
        GradientBoostingRegressor(loss="quantile", alpha=0.1, n_estimators=150, max_depth=3, learning_rate=0.08, random_state=42)
    )
    lower_model.fit(X_train, y_train)

    upper_model = build_pipeline(
        GradientBoostingRegressor(loss="quantile", alpha=0.9, n_estimators=150, max_depth=3, learning_rate=0.08, random_state=42)
    )
    upper_model.fit(X_train, y_train)

    # Feature importances from the point model, mapped back to readable names, for the
    # "why" explanation the API returns alongside each prediction.
    ohe: OneHotEncoder = point_model.named_steps["preprocess"].named_transformers_["cat"]
    feature_names = list(ohe.get_feature_names_out(CATEGORICAL_FEATURES)) + NUMERIC_FEATURES
    importances = dict(zip(feature_names, point_model.named_steps["model"].feature_importances_.tolist()))

    artifact = {
        "point_model": point_model,
        "lower_model": lower_model,
        "upper_model": upper_model,
        "categorical_features": CATEGORICAL_FEATURES,
        "numeric_features": NUMERIC_FEATURES,
        "feature_importances": importances,
        "metrics": {"mae_minutes": round(mae, 2), "r2": round(r2, 3), "n_train": len(X_train), "n_test": len(X_test)},
    }
    joblib.dump(artifact, "models/delay_model.joblib")

    print(f"Delay model trained. MAE={mae:.2f} min, R2={r2:.3f}")
    print("Top feature importances:", sorted(importances.items(), key=lambda kv: -kv[1])[:5])


if __name__ == "__main__":
    main()
