import os

from datetime import datetime
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import JSONResponse
from pymongo import ASCENDING

from services.mongo_service import MongoService
from helpers.diax_helpers import get_diax_by_sender
# from helpers.diax_exporter import export_diax_grouped_by_sender
from helpers.diax_helpers import get_diax_messages
from helpers.diax_importer import import_diax_json
from helpers.diax_text_parser import calculate_text_value

router = APIRouter(
    prefix="/diax",
    tags=["Diax"]
)

default_ranking_path = (
    f"/data/output/diax_ranking_{datetime.now().strftime('%Y-%m-%d')}.txt"
)

default_diax_sum_output_file = f"/data/output/diax_sum_{datetime.now().strftime('%Y-%m-%d')}.txt"

mongo = MongoService()

# db.diax_messages.dropIndex("conversationId_1")

# mongo.db["diax_messages"].create_index(
#     [("id", ASCENDING)],
#     unique=True
# )

# mongo.db["diax_messages"].create_index(
#     [("conversationId", ASCENDING)],
#     unique=True
# )

@router.post("/import-json", summary="Import danych Diax z JSON")
def import_diax(
    file_path: str = "/data/input/diax_data.json"
):
    result = import_diax_json(
        file_path=file_path,
        collection=mongo.db["diax_messages"]
    )

    if result["status"] == "error":
        raise HTTPException(
            status_code=500,
            detail=result["detail"]
        )

    return JSONResponse(result)

@router.get("/messages", summary="Lista wiadomości Diax")
def list_diax_messages(
    sender_name: str | None = Query(None, description="Filtr po nazwie nadawcy"),
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
):
    try:
        messages = get_diax_messages(
            mongo.db["diax_messages"],
            sender_name=sender_name,
            limit=limit,
            offset=offset,
        )

        return {
            "count": len(messages),
            "offset": offset,
            "limit": limit,
            "messages": messages,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@router.get(
    "/by-sender",
    summary="Lista wpisów po fragmencie sender.name"
)
def diax_by_sender(
    sender: str = Query(
        ...,
        description="Fragment nazwy nadawcy (np. trajan)"
    )
):
    try:
        messages = get_diax_by_sender(
            mongo.db["diax_messages"],
            sender_query=sender
        )

        return {
            "query": sender,
            "count": len(messages),
            "messages": messages
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
    
@router.delete(
    "/clear-messages",
    summary="Wyczyść wszystkie wiadomości Diax w kolekcji"
)
def clear_diax_messages():
    try:
        result = mongo.db["diax_messages"].delete_many({})
        return {
            "status": "ok",
            "deleted_count": result.deleted_count
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

# @router.post(
#     "/export-by-sender",
#     summary="Eksport unikalnych tekstów pogrupowanych po sender.name"
# )
# def export_diax(
#     output_path: str = Query(
#         "/data/output/diax_{date}.txt",
#         description="Ścieżka pliku. {date} zostanie zastąpione dzisiejszą datą",
#         example="/data/output/diax_2025-01-05.txt"
#     )
# ):
#     result = export_diax_grouped_by_sender(
#         mongo.db["diax_messages"],
#         output_path=output_path
#     )
#     return result

@router.post("/export-sum", summary="Eksport wiadomości Diax z sumą wartości do pliku")
def export_diax_sums(
    output_file: str = Query(
        default=default_diax_sum_output_file,
        description="Ścieżka pliku wyjściowego"
    )
):
    try:
        collection = mongo.db["diax_messages"]
        messages = list(collection.find({}))

        # grupowanie po sender.name
        grouped: dict[str, list[str]] = {}
        for msg in messages:
            sender = msg.get("sender", {}).get("name", "Unknown")
            text = msg.get("text", "")
            grouped.setdefault(sender, []).append(text)

        # obliczanie sum i sortowanie
        result_list = []
        for sender, texts in grouped.items():
            total_value = sum(calculate_text_value(t) for t in texts)
            result_list.append({
                "sender": sender,
                "total": total_value,
                "texts": texts
            })

        result_list.sort(key=lambda x: x["total"], reverse=True)

        # upewniamy się, że katalog istnieje
        os.makedirs(os.path.dirname(output_file), exist_ok=True)

        # zapis do pliku
        with open(output_file, "w", encoding="utf-8") as f:
            for item in result_list:
                f.write(f"=== {item['sender']}, {item['total']} ===\n")
                for t in item["texts"]:
                    f.write(f"- {t}\n")
                f.write("\n")

        return {"status": "ok", "file": output_file, "count": len(result_list)}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@router.post(
    "/export-ranking",
    summary="Eksport rankingu diaxowania do pliku txt"
)
def export_diax_ranking(
    output_file: str = Query(
        default=default_ranking_path,
        description="Ścieżka pliku wynikowego"
    )
):
    try:
        collection = mongo.db["diax_messages"]

        ranking: dict[str, int] = {}
        sum_total = 0

        for doc in collection.find({}):
            sender = doc.get("sender", {}).get("name", "Unknown")
            text = doc.get("text", "")

            value = calculate_text_value(text)

            ranking[sender] = ranking.get(sender, 0) + value
            sum_total += value

        # sortowanie malejąco po wartości
        sorted_ranking = sorted(
            ranking.items(),
            key=lambda x: x[1],
            reverse=True
        )

        # upewniamy się, że katalog istnieje
        os.makedirs(os.path.dirname(output_file), exist_ok=True)

        # zapis pliku
        with open(output_file, "w", encoding="utf-8") as f:
            f.write(f"Wyniki diaxowania | sum total = {sum_total}\n\n")

            for idx, (sender, total) in enumerate(sorted_ranking, start=1):
                f.write(f"{idx}. {sender}: {total}\n")

        return {
            "status": "ok",
            "file": output_file,
            "players": len(sorted_ranking),
            "sum_total": sum_total
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
