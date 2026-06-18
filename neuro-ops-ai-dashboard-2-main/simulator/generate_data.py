import pandas as pd
import numpy as np
import random
import sys
from datetime import datetime, timedelta

# =========================================================
# CONFIG
# =========================================================
NUM_ROWS = 5000

machines = [
    "Pump-A",
    "Pump-B",
    "Tank-1",
    "Tank-2",
    "Conveyor-1",
    "Valve-1",
    "Cooling-System",
    "Boiler-1"
]

# output file passed from wrapper
output_file = sys.argv[1]

# =========================================================
# MACHINE BASELINES
# realistic operational values
# =========================================================
machine_baselines = {
    "Pump-A": {
        "temperature": 65,
        "pressure": 3.5,
        "vibration": 0.3,
        "rpm": 2400,
        "voltage": 220,
        "flow_rate": 120
    },

    "Pump-B": {
        "temperature": 68,
        "pressure": 3.2,
        "vibration": 0.4,
        "rpm": 2300,
        "voltage": 220,
        "flow_rate": 115
    },

    "Tank-1": {
        "temperature": 50,
        "pressure": 2.5,
        "vibration": 0.1,
        "rpm": 0,
        "voltage": 110,
        "flow_rate": 80
    },

    "Tank-2": {
        "temperature": 52,
        "pressure": 2.6,
        "vibration": 0.1,
        "rpm": 0,
        "voltage": 110,
        "flow_rate": 82
    },

    "Conveyor-1": {
        "temperature": 45,
        "pressure": 1.2,
        "vibration": 0.5,
        "rpm": 1800,
        "voltage": 220,
        "flow_rate": 0
    },

    "Valve-1": {
        "temperature": 40,
        "pressure": 4.0,
        "vibration": 0.2,
        "rpm": 0,
        "voltage": 24,
        "flow_rate": 100
    },

    "Cooling-System": {
        "temperature": 35,
        "pressure": 3.8,
        "vibration": 0.2,
        "rpm": 2000,
        "voltage": 220,
        "flow_rate": 150
    },

    "Boiler-1": {
        "temperature": 90,
        "pressure": 5.5,
        "vibration": 0.4,
        "rpm": 1500,
        "voltage": 240,
        "flow_rate": 130
    }
}

# =========================================================
# MACHINE MEMORY
# maintains realistic temporal drift
# =========================================================
machine_memory = {}

for machine in machines:

    machine_memory[machine] = {

        "temperature_drift": 0,
        "pressure_drift": 0,
        "vibration_drift": 0,
        "rpm_drift": 0,
        "voltage_drift": 0,
        "flow_drift": 0
    }

# =========================================================
# START TIME
# =========================================================
start_time = datetime.now()

data = []

# =========================================================
# DATA GENERATION LOOP
# =========================================================
for i in range(NUM_ROWS):

    timestamp = start_time + timedelta(seconds=i * 5)

    machine = random.choice(machines)

    baseline = machine_baselines[machine]

    memory = machine_memory[machine]

    # =====================================================
    # NORMAL OPERATIONAL DRIFT
    # =====================================================
    memory["temperature_drift"] += random.uniform(-0.3, 1)

    memory["pressure_drift"] += random.uniform(-0.05, 0.03)

    memory["vibration_drift"] += random.uniform(-0.01, 0.03)

    memory["rpm_drift"] += random.uniform(-15, 10)

    memory["voltage_drift"] += random.uniform(-1, 0.5)

    memory["flow_drift"] += random.uniform(-1.5, 1)

    # =====================================================
    # OCCASIONAL ANOMALY INJECTION
    # gradual degradation behavior
    # =====================================================
    if random.random() < 0.04:

        memory["temperature_drift"] += random.uniform(8, 30)

        memory["pressure_drift"] -= random.uniform(0.4, 1.5)

        memory["vibration_drift"] += random.uniform(0.2, 1)

        memory["rpm_drift"] -= random.uniform(80, 800)

        memory["voltage_drift"] -= random.uniform(2, 25)

        memory["flow_drift"] -= random.uniform(3, 20)

    # =====================================================
    # RECOVERY / MAINTENANCE EVENTS
    # simulates fixes and stabilization
    # =====================================================
    if random.random() < 0.03:

        memory["temperature_drift"] *= random.uniform(0.4, 0.85)

        memory["pressure_drift"] *= random.uniform(0.3, 0.8)

        memory["vibration_drift"] *= random.uniform(0.2, 0.7)

        memory["rpm_drift"] *= random.uniform(0.5, 0.9)

        memory["voltage_drift"] *= random.uniform(0.5, 0.9)

        memory["flow_drift"] *= random.uniform(0.5, 0.9)

    # =====================================================
    # SENSOR VALUE GENERATION
    # =====================================================
    temperature = (
        baseline["temperature"]
        + memory["temperature_drift"]
        + np.random.normal(0, 1.5)
    )

    pressure = (
        baseline["pressure"]
        + memory["pressure_drift"]
        + np.random.normal(0, 0.08)
    )

    vibration = (
        baseline["vibration"]
        + memory["vibration_drift"]
        + np.random.normal(0, 0.02)
    )

    rpm = (
        baseline["rpm"]
        + memory["rpm_drift"]
        + np.random.normal(0, 25)
    )

    voltage = (
        baseline["voltage"]
        + memory["voltage_drift"]
        + np.random.normal(0, 1)
    )

    flow_rate = (
        baseline["flow_rate"]
        + memory["flow_drift"]
        + np.random.normal(0, 3)
    )

    # =====================================================
    # SAFETY BOUNDS
    # keeps values realistic
    # =====================================================
    pressure = max(0, pressure)

    vibration = max(0, vibration)

    rpm = max(0, rpm)

    flow_rate = max(0, flow_rate)

    # =====================================================
    # SAVE ROW
    # =====================================================
    data.append([
        timestamp,
        machine,
        round(temperature, 2),
        round(pressure, 2),
        round(vibration, 2),
        round(rpm, 2),
        round(voltage, 2),
        round(flow_rate, 2)
    ])

# =========================================================
# CREATE DATAFRAME
# =========================================================
df = pd.DataFrame(data, columns=[
    "timestamp",
    "machine",
    "temperature",
    "pressure",
    "vibration",
    "rpm",
    "voltage",
    "flow_rate"
])

# =========================================================
# SAVE CSV
# =========================================================
df.to_csv(output_file, index=False)

print("\nDataset generated successfully!")
print(f"Saved to: {output_file}")
print(df.head())