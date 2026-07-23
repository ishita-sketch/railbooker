"""
Generates a synthetic-but-realistic historical dataset of waitlisted bookings
for training the AI Waitlist Confirmation Prediction model.

Encodes the real-world pattern IRCTC users are familiar with: lower WL numbers
confirm far more often and much closer to booking; TATKAL and festival-period
waitlists confirm less often (higher demand, less cancellation-driven churn);
larger classes with more churn (SLEEPER/3A) confirm more often than small
premium classes (1A).

Run: python training/generate_waitlist_data.py
Output: training/data/waitlist_training_data.csv
"""

import numpy as np
import pandas as pd

RNG = np.random.default_rng(seed=7)
N_SAMPLES = 50_000

QUOTA_TYPES = ["GENERAL", "TATKAL", "LADIES", "SENIOR_CITIZEN", "PREMIUM_TATKAL"]
QUOTA_CONFIRM_MULTIPLIER = {"GENERAL": 1.0, "TATKAL": 0.55, "LADIES": 0.85, "SENIOR_CITIZEN": 0.95, "PREMIUM_TATKAL": 0.45}

COACH_TYPES = ["SLEEPER", "THIRD_AC", "SECOND_AC", "FIRST_AC", "CHAIR_CAR"]
COACH_CHURN_MULTIPLIER = {"SLEEPER": 1.15, "THIRD_AC": 1.05, "SECOND_AC": 0.85, "FIRST_AC": 0.5, "CHAIR_CAR": 1.0}

FESTIVAL_MONTHS = {3, 10, 11}


def generate() -> pd.DataFrame:
    initial_wl_position = RNG.integers(1, 121, size=N_SAMPLES)
    quota_type = RNG.choice(QUOTA_TYPES, size=N_SAMPLES, p=[0.55, 0.2, 0.1, 0.1, 0.05])
    coach_type = RNG.choice(COACH_TYPES, size=N_SAMPLES, p=[0.35, 0.3, 0.15, 0.05, 0.15])
    days_before_departure_at_booking = RNG.integers(1, 61, size=N_SAMPLES)
    total_seats_in_class = RNG.integers(20, 90, size=N_SAMPLES)
    month = RNG.integers(1, 13, size=N_SAMPLES)
    is_festival = np.isin(month, list(FESTIVAL_MONTHS)).astype(int)

    quota_mult = np.array([QUOTA_CONFIRM_MULTIPLIER[q] for q in quota_type])
    coach_mult = np.array([COACH_CHURN_MULTIPLIER[c] for c in coach_type])

    # Confirmation probability drops off as WL position grows, scaled by quota/coach
    # churn multipliers and dampened during festival season (less cancellation churn).
    base_prob = np.exp(-initial_wl_position / (18.0 * coach_mult))
    base_prob *= quota_mult
    base_prob *= np.where(is_festival, 0.7, 1.0)
    base_prob *= 1.0 + (days_before_departure_at_booking / 200.0)  # booking earlier helps a bit
    base_prob = np.clip(base_prob, 0.02, 0.97)

    confirmed = (RNG.uniform(size=N_SAMPLES) < base_prob).astype(int)

    # For confirmed bookings, simulate how many days before departure the confirmation
    # happened — lower WL numbers confirm earlier, higher ones confirm right at chart prep.
    days_before_departure_confirmed = np.clip(
        RNG.normal(loc=np.clip(6 - initial_wl_position / 20.0, 0.2, 6), scale=1.5, size=N_SAMPLES), 0, 15
    ).round(1)
    days_before_departure_confirmed = np.where(confirmed == 1, days_before_departure_confirmed, np.nan)

    return pd.DataFrame(
        {
            "initial_wl_position": initial_wl_position,
            "quota_type": quota_type,
            "coach_type": coach_type,
            "days_before_departure_at_booking": days_before_departure_at_booking,
            "total_seats_in_class": total_seats_in_class,
            "is_festival_period": is_festival,
            "confirmed": confirmed,
            "days_before_departure_confirmed": days_before_departure_confirmed,
        }
    )


if __name__ == "__main__":
    df = generate()
    df.to_csv("training/data/waitlist_training_data.csv", index=False)
    print(f"Wrote {len(df)} rows to training/data/waitlist_training_data.csv")
    print(f"Overall confirmation rate: {df['confirmed'].mean():.2%}")
