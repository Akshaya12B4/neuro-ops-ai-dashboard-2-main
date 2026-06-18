import os
import glob
import json
import time
import shutil

from concurrent.futures import (
    ProcessPoolExecutor,
    as_completed
)

from classify_data import classify_file

# =====================================================
# CONFIG
# =====================================================

RAW_DIR = "../data/raw"

PROCESSED_DIR = "../data/processed"

ARCHIVE_DIR = "../data/archive"

CHECKPOINT_DIR = "../data/checkpoints"

CHECKPOINT_FILE = (
    f"{CHECKPOINT_DIR}/stream_checkpoint.json"
)

POLL_INTERVAL = 2

MAX_WORKERS = 4

# =====================================================
# CREATE DIRECTORIES
# =====================================================

os.makedirs(RAW_DIR, exist_ok=True)

os.makedirs(PROCESSED_DIR, exist_ok=True)

os.makedirs(ARCHIVE_DIR, exist_ok=True)

os.makedirs(CHECKPOINT_DIR, exist_ok=True)

# =====================================================
# LOAD CHECKPOINT
# =====================================================

def load_checkpoint():

    if not os.path.exists(CHECKPOINT_FILE):

        return {
            "last_processed": None
        }

    with open(CHECKPOINT_FILE, "r") as f:

        return json.load(f)

# =====================================================
# SAVE CHECKPOINT
# =====================================================

def save_checkpoint(file_name):

    checkpoint = {

        "last_processed": file_name,

        "updated_at": str(time.time())
    }

    with open(CHECKPOINT_FILE, "w") as f:

        json.dump(
            checkpoint,
            f,
            indent=4
        )

# =====================================================
# MOVE FILE
# =====================================================

def move_file(file_path, target_dir):

    file_name = os.path.basename(
        file_path
    )

    target_path = os.path.join(
        target_dir,
        file_name
    )

    shutil.move(
        file_path,
        target_path
    )

# =====================================================
# PROCESS FILE
# =====================================================

def process_file(file_path):

    file_name = os.path.basename(
        file_path
    )

    print(
        f"[PROCESSING] {file_name}"
    )

    try:

        result = classify_file(
            file_path
        )

        print(
            f"[SUCCESS] {file_name}"
        )

        # ---------------------------------------------
        # MOVE TO PROCESSED
        # ---------------------------------------------

        move_file(
            file_path,
            PROCESSED_DIR
        )

        return {

            "status": "success",

            "file": file_name,

            "result": result
        }

    except Exception as e:

        print(
            f"[FAILED] {file_name}"
        )

        print(e)

        # ---------------------------------------------
        # MOVE FAILED FILE TO ARCHIVE
        # ---------------------------------------------

        move_file(
            file_path,
            ARCHIVE_DIR
        )

        return {

            "status": "failed",

            "file": file_name
        }

# =====================================================
# MAIN STREAM LOOP
# =====================================================

def main():

    print(
        "\nStarting telemetry "
        "stream reader...\n"
    )

    checkpoint = load_checkpoint()

    last_processed = checkpoint.get(
        "last_processed"
    )

    executor = ProcessPoolExecutor(
        max_workers=MAX_WORKERS
    )

    processing = set()

    while True:

        try:

            # =========================================
            # READ RAW FILES
            # =========================================

            files = glob.glob(
                f"{RAW_DIR}/*.csv"
            )

            files.sort(reverse=True)

            futures = []

            for file_path in files:

                file_name = os.path.basename(
                    file_path
                )

                # -------------------------------------
                # SKIP CURRENTLY PROCESSING
                # -------------------------------------

                if file_name in processing:

                    continue

                # -------------------------------------
                # CHECKPOINT RECOVERY
                # -------------------------------------

                if (
                    last_processed
                    and file_name <= last_processed
                ):

                    continue

                print(
                    f"[NEW FILE] {file_name}"
                )

                processing.add(file_name)

                future = executor.submit(
                    process_file,
                    file_path
                )

                futures.append(future)

            # =========================================
            # HANDLE COMPLETED TASKS
            # =========================================

            for future in as_completed(
                futures
            ):

                try:

                    result = future.result()

                    file_name = result["file"]

                    # ---------------------------------
                    # SAVE CHECKPOINT
                    # ---------------------------------

                    save_checkpoint(
                        file_name
                    )

                    processing.remove(
                        file_name
                    )

                    print(
                        f"[CHECKPOINT SAVED] "
                        f"{file_name}"
                    )

                except Exception as e:

                    print(
                        "[PROCESS ERROR]"
                    )

                    print(e)

            time.sleep(POLL_INTERVAL)

        except KeyboardInterrupt:

            print(
                "\nStopping stream reader..."
            )

            executor.shutdown(
                wait=False
            )

            break

        except Exception as e:

            print(
                "[STREAM ERROR]"
            )

            print(e)

# =====================================================
# ENTRY
# =====================================================

if __name__ == "__main__":

    main()