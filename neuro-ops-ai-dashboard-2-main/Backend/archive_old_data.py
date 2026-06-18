import os
import shutil
from datetime import datetime, timedelta

# =====================================================
# CONFIG
# =====================================================

SOURCE_FOLDERS = [
    "data/raw",
    "data/classified/normal",
    "data/classified/warning",
    "data/classified/critical"
]

ARCHIVE_DIR = "data/archive"

RETENTION_DAYS = 15

# =====================================================
# CREATE ARCHIVE DIRECTORY
# =====================================================

os.makedirs(ARCHIVE_DIR, exist_ok=True)

# =====================================================
# TIME THRESHOLD
# =====================================================

cutoff_time = datetime.now() - timedelta(
    days=RETENTION_DAYS
)

print("\nStarting archival process...\n")

# =====================================================
# ARCHIVAL LOGIC
# =====================================================

for folder in SOURCE_FOLDERS:

    if not os.path.exists(folder):
        continue

    for file_name in os.listdir(folder):

        file_path = os.path.join(folder, file_name)

        # skip directories
        if not os.path.isfile(file_path):
            continue

        # -------------------------------------------------
        # FILE LAST MODIFIED TIME
        # -------------------------------------------------
        modified_time = datetime.fromtimestamp(
            os.path.getmtime(file_path)
        )

        # -------------------------------------------------
        # CHECK RETENTION
        # -------------------------------------------------
        if modified_time < cutoff_time:

            # preserve folder structure in archive
            relative_folder = os.path.relpath(
                folder,
                "data"
            )

            archive_subdir = os.path.join(
                ARCHIVE_DIR,
                relative_folder
            )

            os.makedirs(
                archive_subdir,
                exist_ok=True
            )

            destination = os.path.join(
                archive_subdir,
                file_name
            )

            # -------------------------------------------------
            # MOVE FILE
            # -------------------------------------------------
            shutil.move(file_path, destination)

            print(
                f"[ARCHIVED] "
                f"{file_name}"
            )

print("\nArchival process completed.\n")