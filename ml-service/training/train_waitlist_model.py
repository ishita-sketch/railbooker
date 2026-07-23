"""
Trains the AI Waitlist Confirmation Prediction model:
  - A GradientBoostingClassifier predicting P(confirmation) for a given WL entry.
  - A GradientBoostingRegressor (trained only on confirmed cases) predicting how
    many days before departure the confirmation is likely to happen.

Saves both + metrics + feature importances into models/waitlist_model.joblib.

Run: python training/train_waitlist_model.py (after generate_waitlist_data.py)
"""

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingClassifier, GradientBoostingRegressor
from sklearn.metrics import accuracy_score, mean_absolute_error, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

NUMERIC_FEATURES = ["initial_wl_position", "days_before_departure_at_booking", "total_seats_in_class", "is_festival_period"]
CATEGORICAL_FEATURES = ["quota_type", "coach_type"]


def build_pipeline(estimator) -> Pipeline:
    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
            ("num", "passthrough", NUMERIC_FEATURES),
        ]
    )
    return Pipeline(steps=[("preprocess", preprocessor), ("model", estimator)])


def main() -> None:
    df = pd.read_csv("training/data/waitlist_training_data.csv")
    X = df[CATEGORICAL_FEATURES + NUMERIC_FEATURES]
    y_confirmed = df["confirmed"]

    X_train, X_test, y_train, y_test = train_test_split(X, y_confirmed, test_size=0.2, random_state=42, stratify=y_confirmed)

    classifier = build_pipeline(
        GradientBoostingClassifier(n_estimators=200, max_depth=3, learning_rate=0.08, random_state=42)
    )
    classifier.fit(X_train, y_train)
    proba = classifier.predict_proba(X_test)[:, 1]
    preds = classifier.predict(X_test)
    auc = roc_auc_score(y_test, proba)
    acc = accuracy_score(y_test, preds)

    # Timing regressor: only trained on rows that actually confirmed.
    confirmed_df = df[df["confirmed"] == 1].dropna(subset=["days_before_departure_confirmed"])
    Xc = confirmed_df[CATEGORICAL_FEATURES + NUMERIC_FEATURES]
    yc = confirmed_df["days_before_departure_confirmed"]
    Xc_train, Xc_test, yc_train, yc_test = train_test_split(Xc, yc, test_size=0.2, random_state=42)

    timing_model = build_pipeline(
        GradientBoostingRegressor(n_estimators=150, max_depth=3, learning_rate=0.08, random_state=42)
    )
    timing_model.fit(Xc_train, yc_train)
    timing_mae = mean_absolute_error(yc_test, timing_model.predict(Xc_test))

    ohe: OneHotEncoder = classifier.named_steps["preprocess"].named_transformers_["cat"]
    feature_names = list(ohe.get_feature_names_out(CATEGORICAL_FEATURES)) + NUMERIC_FEATURES
    importances = dict(zip(feature_names, classifier.named_steps["model"].feature_importances_.tolist()))

    artifact = {
        "classifier": classifier,
        "timing_model": timing_model,
        "categorical_features": CATEGORICAL_FEATURES,
        "numeric_features": NUMERIC_FEATURES,
        "feature_importances": importances,
        "metrics": {
            "roc_auc": round(auc, 3),
            "accuracy": round(acc, 3),
            "timing_mae_days": round(timing_mae, 2),
            "n_train": len(X_train),
            "n_test": len(X_test),
        },
    }
    joblib.dump(artifact, "models/waitlist_model.joblib")

    print(f"Waitlist model trained. ROC-AUC={auc:.3f}, Accuracy={acc:.3f}, Timing MAE={timing_mae:.2f} days")
    print("Top feature importances:", sorted(importances.items(), key=lambda kv: -kv[1])[:5])


if __name__ == "__main__":
    main()
