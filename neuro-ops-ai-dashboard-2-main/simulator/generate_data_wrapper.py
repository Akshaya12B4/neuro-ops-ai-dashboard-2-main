import os
import sys
import time
import subprocess

from datetime import datetime

# ===================================================
# CONFIG
# ===================================================

OUTPUT_DIR = "../data/raw"

GENERATOR_SCRIPT = "generate_data.py"

# generate every 60 seconds
GENERATION_INTERVAL = 60

# ===================================================
# CREATE OUTPUT DIRECTORY
# ===================================================

os.makedirs(
    OUTPUT_DIR,
    exist_ok=True
)

print(
    "Starting industrial dataset "
    "generation pipeline...\n"
)

# ===================================================
# CONTINUOUS GENERATION LOOP
# ===================================================

while True:

    try:

        # ===========================================
        # UNIQUE TIMESTAMP FILE NAME
        # ===========================================

        timestamp = datetime.now().strftime(
            "%Y%m%d_%H%M%S"
        )

        output_file = (
            f"{OUTPUT_DIR}/"
            f"industrial_sensor_data_"
            f"{timestamp}.csv"
        )

        print(
            f"[INFO] Generating dataset: "
            f"{output_file}"
        )

        # ===========================================
        # RUN GENERATOR SCRIPT
        # ===========================================

        result = subprocess.run(
            [
                sys.executable,
                GENERATOR_SCRIPT,
                output_file
            ]
        )

        # ===========================================
        # SUCCESS / FAILURE
        # ===========================================

        if result.returncode == 0:

            print(
                f"[SUCCESS] Dataset saved: "
                f"{output_file}"
            )

        else:

            print(
                f"[FAILED] Dataset generation failed: "
                f"{output_file}"
            )

        # ===========================================
        # WAIT BEFORE NEXT GENERATION
        # ===========================================

        print(
            f"[WAITING] Next generation in "
            f"{GENERATION_INTERVAL} seconds...\n"
        )

        time.sleep(
            GENERATION_INTERVAL
        )

    except KeyboardInterrupt:

        print(
            "\n[STOPPED] Dataset generation "
            "pipeline terminated."
        )

        break

    except Exception as e:

        print(
            f"[ERROR] {e}"
        )

        time.sleep(5)