import os
import json
import requests
from typing import Dict
from dto.diax_message_dto import DiaxMessageDTO
from pymongo.errors import DuplicateKeyError

SOLR_URL = os.getenv("SOLR_URL")

def import_diax_json(file_path: str, collection) -> Dict:
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            data = json.load(f)
            # preview = json.dumps(data, ensure_ascii=False)[:300]
            # print(preview)

        if not isinstance(data, list):
            return {"status": "error", "detail": "JSON musi być listą obiektów"}

        inserted = 0
        skipped = 0
        solr_docs = []

        for raw in data:
            dto = DiaxMessageDTO.from_dict(raw)
            # print(f"\ndto: {dto}\n")
            try:
                collection.insert_one(dto.to_mongo())
                inserted += 1
                solr_docs.append(dto.to_solr())
            except DuplicateKeyError:
                skipped += 1
            except Exception as e:
                skipped += 1
                print(f"Nie udało się wstawić rekord: {e}")
        if solr_docs:
            requests.post(
                f"{SOLR_URL}/update",
                json=solr_docs,
                params={"commit": "true"},
                timeout=10
            )

        return {
            "status": "ok",
            "inserted": inserted,
            "skipped": skipped,
            "indexed_solr": len(solr_docs),
            "total": len(data)
        }

    except FileNotFoundError:
        return {"status": "error", "detail": "Nie znaleziono pliku JSON"}
    except json.JSONDecodeError as e:
        return {"status": "error", "detail": f"Błąd parsowania JSON: {str(e)}"}
    except Exception as e:
        return {"status": "error", "detail": str(e)}
