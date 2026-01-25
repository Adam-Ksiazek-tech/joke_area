# helpers/json_importer.py
import json
from pathlib import Path
from pymongo.collection import Collection
from typing import Any, Dict, List

def import_json_from_file(file_path: str, collection: Collection) -> dict:
    """
    Import JSON file do MongoDB.
    Plik powinien zawierać listę obiektów JSON.
    """
    path = Path(file_path)

    if not path.exists():
        return {
            "status": "error",
            "detail": "File not found",
            "saved": 0,
            "errors": 1,
            "error_lines": []
        }

    saved, errors = 0, 0
    error_lines = []

    try:
        with path.open("r", encoding="utf-8") as f:
            data = json.load(f)

        if not isinstance(data, list):
            return {
                "status": "error",
                "detail": "JSON must be a list of objects",
                "saved": 0,
                "errors": 1,
                "error_lines": []
            }

        for idx, obj in enumerate(data, start=1):
            if not isinstance(obj, dict):
                errors += 1
                error_lines.append({
                    "line": idx,
                    "error": f"Expected JSON object, got {type(obj).__name__}",
                    "obj": obj
                })
                continue

            try:
                collection.insert_one(obj)
                saved += 1
            except Exception as e:
                errors += 1
                error_lines.append({
                    "line": idx,
                    "error": str(e),
                    "obj": obj
                })

    except json.JSONDecodeError as e:
        return {
            "status": "error",
            "detail": f"Invalid JSON: {str(e)}",
            "saved": saved,
            "errors": errors,
            "error_lines": error_lines
        }
    except Exception as e:
        return {
            "status": "error",
            "detail": str(e),
            "saved": saved,
            "errors": errors,
            "error_lines": error_lines
        }

    return {
        "status": "ok",
        "saved": saved,
        "errors": errors,
        "error_lines": error_lines
    }
