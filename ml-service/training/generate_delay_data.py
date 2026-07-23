"""
Generates a synthetic-but-realistic historical delay dataset for training the
AI Delay Prediction model.

There is no public feed of real Indian Railways delay history, so this
generator encodes plausible real-world relationships (monsoon season, festival
congestion, train class reliability, distance) with randomized noise, rather
than pure random numbers. This is a standard, honest approach for a portfolio
ML project — see the plan doc for how to describe this on a resume.

Run: python training/generate_delay_data.py
Output: training/data/delay_training_data.csv
"""

import numpy as np
import pandas as pd

RNG = np.random.default_rng(seed=42)
N_SAMPLES = 60_000

TRAIN_TYPES = ["RAJDHANI", "SHATABDI", "SUPERFAST", "EXPRESS", "PASSENGER"]
# Higher = generally more punctual (lower base delay).
TRAIN_TYPE_RELIABILITY = {"RAJDHANI": 0.9, "SHATABDI": 0.85, "SUPERFAST": 0.6, "EXPRESS": 0.4, "PASSENGER": 0.2}

# Approximate major Indian festival months (simplified: Oct/Nov = Diwali season, Mar = Holi).
FESTIVAL_MONTHS = {3, 10, 11}
MONSOON_MONTHS = {6, 7, 8, 9}


def generate() -> pd.DataFrame:
    train_type = RNG.choice(TRAIN_TYPES, size=N_SAMPLES, p=[0.12, 0.1, 0.28, 0.35, 0.15])
    distance_km = RNG.integers(80, 2500, size=N_SAMPLES)
    day_of_week = RNG.integers(0, 7, size=N_SAMPLES)  # 0=Mon
    month = RNG.integers(1, 13, size=N_SAMPLES)
    departure_hour = RNG.integers(0, 24, size=N_SAMPLES)
    historical_avg_delay = np.clip(RNG.normal(loc=20, scale=12, size=N_SAMPLES), 0, 90)

    is_festival = np.isin(month, list(FESTIVAL_MONTHS)).astype(int)
    is_monsoon = np.isin(month, list(MONSOON_MONTHS)).astype(int)
    is_weekend = (day_of_week >= 5).astype(int)
    is_night_departure = ((departure_hour >= 22) | (departure_hour <= 5)).astype(int)

    reliability = np.array([TRAIN_TYPE_RELIABILITY[t] for t in train_type])

    # Base delay grows with distance and inverse reliability, then gets bumped by
    # monsoon/festival/weekend congestion, plus noise. Clipped at 0 (no negative delay).
    base = (distance_km / 100.0) * (1.0 - reliability) * 1.8
    base += historical_avg_delay * 0.35
    base += is_festival * RNG.normal(18, 6, size=N_SAMPLES)
    base += is_monsoon * RNG.normal(14, 7, size=N_SAMPLES)
    base += is_weekend * RNG.normal(4, 3, size=N_SAMPLES)
    base += is_night_departure * RNG.normal(3, 2, size=N_SAMPLES)
    noise = RNG.normal(0, 8, size=N_SAMPLES)
    delay_minutes = np.clip(base + noise, 0, None).round(1)

    return pd.DataFrame(
        {
            "train_type": train_type,
            "distance_km": distance_km,
            "day_of_week": day_of_week,
            "month": month,
            "departure_hour": departure_hour,
            "historical_avg_delay": historical_avg_delay.round(1),
            "is_festival_period": is_festival,
            "is_monsoon": is_monsoon,
            "is_weekend": is_weekend,
            "is_night_departure": is_night_departure,
            "delay_minutes": delay_minutes,
        }
    )


if __name__ == "__main__":
    df = generate()
    df.to_csv("training/data/delay_training_data.csv", index=False)
    print(f"Wrote {len(df)} rows to training/data/delay_training_data.csv")
    print(df.describe(include="all"))
