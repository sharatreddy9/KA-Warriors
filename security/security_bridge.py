
import sys
import json
from pathlib import Path
from security import encrypt_file, calculate_sha256

BASE_DIR = Path(__file__).resolve().parent
KEY_PATH = BASE_DIR / "key.bin"

try:
    action = sys.argv[1]
    input_path = Path(sys.argv[2])
    output_path = Path(sys.argv[3])

    with open(KEY_PATH, "rb") as file:
        key = file.read()

    if len(key) != 32:
        raise ValueError("Invalid AES-256 key")

    if action == "encrypt":
        encrypt_file(str(input_path), str(output_path), key)

        print(json.dumps({
            "success": True,
            "message": "Encryption successful",
            "sha256": calculate_sha256(str(input_path))
        }))
    else:
        raise ValueError("Unknown action")

except Exception as error:
    print(json.dumps({
        "success": False,
        "message": str(error)
    }))
    sys.exit(1)
