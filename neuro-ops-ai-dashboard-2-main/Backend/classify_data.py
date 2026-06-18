import os
import pandas as pd

from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

# =====================================================
# CONFIG
# =====================================================

CLASSIFIED_DIR = "data/classified"

FEATURES = [
    "temperature",
    "pressure",
    "vibration",
    "rpm",
    "voltage",
    "flow_rate"
]

# =====================================================
# CREATE OUTPUT DIRECTORIES
# =====================================================

os.makedirs(CLASSIFIED_DIR, exist_ok=True)

os.makedirs(f"{CLASSIFIED_DIR}/normal", exist_ok=True)

os.makedirs(f"{CLASSIFIED_DIR}/warning", exist_ok=True)

os.makedirs(f"{CLASSIFIED_DIR}/critical", exist_ok=True)

# =====================================================
# CLASSIFICATION FUNCTION
# =====================================================

def classify_file(file_path):

    # -------------------------------------------------
    # LOAD DATA
    # -------------------------------------------------
    df = pd.read_csv(file_path)

    # -------------------------------------------------
    # SCALE FEATURES
    # -------------------------------------------------
    scaler = StandardScaler()

    X_scaled = scaler.fit_transform(
        df[FEATURES]
    )

    # -------------------------------------------------
    # ANOMALY DETECTION MODEL
    # -------------------------------------------------
    model = IsolationForest(
        n_estimators=100,
        contamination=0.15,
        random_state=42
    )

    model.fit(X_scaled)

    # -------------------------------------------------
    # GENERATE SCORES
    # -------------------------------------------------
    df["anomaly_score"] = (
        model.decision_function(X_scaled)
    )

    # normalize scores
    min_score = df["anomaly_score"].min()

    max_score = df["anomaly_score"].max()

    df["normalized_score"] = (
        (df["anomaly_score"] - min_score)
        / (max_score - min_score)
    )

    # -------------------------------------------------
    # HEALTH SCORE
    # -------------------------------------------------
    df["health_score"] = (
        df["normalized_score"] * 100
    ).round(2)

    # -------------------------------------------------
    # SEVERITY
    # -------------------------------------------------
    def severity(score):

        if score < 0.25:
            return "critical"

        elif score < 0.50:
            return "warning"

        return "normal"

    df["severity"] = (
        df["normalized_score"]
        .apply(severity)
    )

    # -------------------------------------------------
    # FILE IDENTIFIER
    # -------------------------------------------------
    file_name = os.path.basename(file_path)

    file_id = os.path.splitext(file_name)[0]

    # -------------------------------------------------
    # SPLIT DATASETS
    # -------------------------------------------------
    normal_df = (
        df[df["severity"] == "normal"]
    )

    warning_df = (
        df[df["severity"] == "warning"]
    )

    critical_df = (
        df[df["severity"] == "critical"]
    )

    # -------------------------------------------------
    # SAVE OUTPUT FILES
    # -------------------------------------------------
    normal_df.to_csv(
        f"{CLASSIFIED_DIR}/normal/{file_id}_normal.csv",
        index=False
    )

    warning_df.to_csv(
        f"{CLASSIFIED_DIR}/warning/{file_id}_warning.csv",
        index=False
    )

    critical_df.to_csv(
        f"{CLASSIFIED_DIR}/critical/{file_id}_critical.csv",
        index=False
    )

    return {
        "status": "success",
        "file": file_name
    }