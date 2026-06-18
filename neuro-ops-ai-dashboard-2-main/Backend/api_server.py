from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import pandas as pd
import os
import glob

# =========================================================
# FASTAPI APP
# =========================================================

app = FastAPI(
    title="NeuroOps AI Backend",
    version="1.0.0"
)

# =========================================================
# CORS
# allows frontend connection
# =========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================================================
# CONFIG
# =========================================================

CLASSIFIED_DIR = "../data/classified"

MASTER_FILE = (
    f"{CLASSIFIED_DIR}/classified_sensor_data.csv"
)
print("CLASSIFIED_DIR:", CLASSIFIED_DIR)

print("MASTER_FILE:", MASTER_FILE)

# =========================================================
# MACHINE STATE ENGINE
# =========================================================

def calculate_severity(health_score):

    if health_score < 25:
        return "critical"

    elif health_score < 50:
        return "warning"

    return "normal"

# =========================================================
# LOAD LATEST MACHINE STATES
# =========================================================

def get_latest_machine_states():
    print(
    "MASTER FILE EXISTS:",
    os.path.exists(MASTER_FILE)
    )

    # -----------------------------------------------------
    # CHECK FILE EXISTS
    # -----------------------------------------------------
    if not os.path.exists(MASTER_FILE):

        return []

    # -----------------------------------------------------
    # LOAD DATA
    # -----------------------------------------------------
    df = pd.read_csv(MASTER_FILE)

    # -----------------------------------------------------
    # SORT BY TIMESTAMP
    # -----------------------------------------------------
    df["timestamp"] = pd.to_datetime(
        df["timestamp"]
    )

    df = df.sort_values(
        by="timestamp",
        ascending=False
    )

    # -----------------------------------------------------
    # GET LATEST STATE PER MACHINE
    # -----------------------------------------------------
    latest_states = (
        df.groupby("machine")
        .first()
        .reset_index()
    )

    # -----------------------------------------------------
    # BUILD RESPONSE
    # -----------------------------------------------------
    machines = []

    for _, row in latest_states.iterrows():

        health_score = row["health_score"]

        severity = calculate_severity(
            health_score
        )

        machine_state = {

            "machine": row["machine"],

            "timestamp": str(row["timestamp"]),

            "severity": severity,

            "health_score": round(
                float(health_score),
                2
            ),

            "temperature": round(
                float(row["temperature"]),
                2
            ),

            "pressure": round(
                float(row["pressure"]),
                2
            ),

            "vibration": round(
                float(row["vibration"]),
                2
            ),

            "rpm": round(
                float(row["rpm"]),
                2
            ),

            "voltage": round(
                float(row["voltage"]),
                2
            ),

            "flow_rate": round(
                float(row["flow_rate"]),
                2
            )
        }

        machines.append(machine_state)

    return machines

# =========================================================
# API ROUTES
# =========================================================

@app.get("/")

def root():

    return {
        "message": "NeuroOps AI Backend Running"
    }

# =========================================================
# LIVE MACHINE STATES
# =========================================================

@app.get("/machines/live")

def live_machines():

    machines = get_latest_machine_states()

    return {
        "machines": machines,
        "count": len(machines)
    }

# =========================================================
# LIVE ALERTS
# =========================================================

@app.get("/alerts/live")

def live_alerts():

    machines = get_latest_machine_states()

    alerts = []

    for machine in machines:

        if machine["severity"] == "critical":

            alerts.append({

                "machine": machine["machine"],

                "severity": "critical",

                "message":
                    f"{machine['machine']} "
                    f"requires immediate attention",

                "health_score":
                    machine["health_score"]
            })

        elif machine["severity"] == "warning":

            alerts.append({

                "machine": machine["machine"],

                "severity": "warning",

                "message":
                    f"{machine['machine']} "
                    f"showing unstable behavior",

                "health_score":
                    machine["health_score"]
            })

    return {
        "alerts": alerts,
        "count": len(alerts)
    }

# =========================================================
# SYSTEM OVERVIEW
# =========================================================

@app.get("/system/overview")

def system_overview():

    machines = get_latest_machine_states()

    if len(machines) == 0:

        return {
            "status": "no_data"
        }

    total_health = sum(
        m["health_score"]
        for m in machines
    )

    avg_health = (
        total_health / len(machines)
    )

    critical_count = len([
        m for m in machines
        if m["severity"] == "critical"
    ])

    warning_count = len([
        m for m in machines
        if m["severity"] == "warning"
    ])

    return {

        "total_machines": len(machines),

        "average_health": round(
            avg_health,
            2
        ),

        "critical_machines":
            critical_count,

        "warning_machines":
            warning_count,

        "healthy_machines":
            len(machines)
            - critical_count
            - warning_count
    }

# =========================================================
# RUN SERVER
# =========================================================

# run using:
#
# uvicorn api_server:app --reload
#
# backend default:
# http://localhost:8000
#
# swagger docs:
# http://localhost:8000/docs