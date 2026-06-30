import os
import requests

import json
import tempfile
from fastapi import UploadFile, File

from datetime import date, datetime
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import JSONResponse
from pymongo import ASCENDING

from services.mongo_service import MongoService
from helpers.diax_helpers import get_diax_by_sender
from helpers.diax_helpers import get_diax_messages
from helpers.diax_top_helpers import get_diax_top

from helpers.diax_importer import import_diax_json
from helpers.diax_text_parser import calculate_text_value
from helpers.diax_helpers import patch_diax_message_text_value
from helpers.solr_helpers import normalize_sender
from fastapi import Path, Body
from typing import List, Dict

from helpers.diax_ranking_calculator import DiaxRankingCalculator


SOLR_URL = os.getenv("SOLR_URL")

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


@router.post("/import-json-upload")
async def import_diax_upload(
    file: UploadFile = File(...)
):
    try:
        content = await file.read()
        data = json.loads(content)

        # zapis tymczasowy (jeśli Twoje importer wymaga pliku)
        with tempfile.NamedTemporaryFile(delete=False, suffix=".json") as tmp:
            tmp.write(content)
            tmp_path = tmp.name

        result = import_diax_json(
            file_path=tmp_path,
            collection=mongo.db["diax_messages"]
        )

        return JSONResponse(result)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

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
        query = {}
        if sender_name:
            query["sender.name"] = sender_name
        # 1️⃣ policz wszystkie pasujące dokumenty
        total_count = mongo.db["diax_messages"].count_documents(query)

        # 2️⃣ pobierz tylko stronę (limit/offset)
        messages = get_diax_messages(
            mongo.db["diax_messages"],
            sender_name=sender_name,
            limit=limit,
            offset=offset,
        )

        return {
            "count": total_count,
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
    "/export-ranking-old",
    summary="Eksport rankingu diaxowania do pliku txt"
)


@router.post("/export-ranking")
def export_diax_ranking(
    output_file: str = Query(
        default=default_ranking_path,
        description="Ścieżka pliku wynikowego"
    )
):
    try:
        calculator = DiaxRankingCalculator(
            mongo.db["diax_messages"],
            members_collection=mongo.db["members"]
        )
        result = calculator.calculate()

        os.makedirs(os.path.dirname(output_file), exist_ok=True)

        # with open(output_file, "w", encoding="utf-8") as f:
        #     f.write(
        #         f"Wyniki diaxowania | "
        #         f"sum total = {result['sum_total']}\n"                
        #     )

        #     for idx, item in enumerate(result["ranking"], start=1):
        #         f.write(f"{idx}. {item.sender}: {item.total}\n")

        with open(output_file, "w", encoding="utf-8") as f:
            f.write(
                f"Wyniki diaxowania | "
                f"sum total = {result['sum_total']}\n\n"                
            )

            non_zero = [item for item in result["ranking"] if item.total != 0]
            zeros = [item for item in result["ranking"] if item.total == 0]

            # --- NIEZEROWI ---
            for item in non_zero:
                f.write(f"{item.sender}: {item.total}\n")

            

            # --- ZERA ---
            # f.write("\n")
            # if zeros:
            #     zeros_line = ", ".join(item.sender for item in zeros)
            #     f.write(f"Nie odnotowano wpłaty: {zeros_line}\n")

            f.write("Zachęcamy każdego do diaxowania przynajmniej jednego obozu. Każde wsparcie zwiększa siłę i potencjał gildii, a diaxowanie co najmniej jednego obozu stanowi bilet wstępu do konkursu Lucky Diax.")

        return {
            "status": "ok",
            "file": output_file,
            "players": result["players"],
            "sum_total": result["sum_total"],
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post(
    "/export-json",
    summary="Eksport rankingu diaxowania jako lista krotek (Python)"
)
def export_diax_python(
    output_file: str = Query(
        default=f"/data/output/diax_uczestnicy_{datetime.now().strftime('%Y-%m-%d')}.py",
        description="Ścieżka pliku wynikowego (.py lub .txt)"
    )
):
    try:
        collection = mongo.db["diax_messages"]

        ranking: dict[str, int] = {}

        for doc in collection.find({}):
            sender = doc.get("sender", {}).get("name", "Unknown")
            text = doc.get("text", "")

            value = calculate_text_value(text)
            ranking[sender] = ranking.get(sender, 0) + value

        # sortowanie malejąco
        sorted_ranking = sorted(
            ranking.items(),
            key=lambda x: x[1],
            reverse=True
        )

        os.makedirs(os.path.dirname(output_file), exist_ok=True)

        with open(output_file, "w", encoding="utf-8") as f:
            f.write("uczestnicy = [\n")
            for sender, total in sorted_ranking:
                f.write(f'    ("{sender}", {total}),\n')
            f.write("]\n")

        return {
            "status": "ok",
            "file": output_file,
            "players": len(sorted_ranking)
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

@router.get("/by-sender-fuzzy")
def by_sender_fuzzy(sender: str):
    norm = normalize_sender(sender)

    r = requests.get(
        f"{SOLR_URL}/select",
        params={
            "q": f"sender_name_norm:{norm}~1",
            "rows": 50,
            "sort": "text_value desc"
        }
    )

    data = r.json()["response"]

    return {
        "query": sender,
        "normalized": norm,
        "count": data["numFound"],
        "messages": data["docs"]
    }

def normalize_sender(sender: str) -> str:
    # Twoja funkcja normalizująca nazwy nadawców
    return sender.lower().replace(" ", "_")

@router.get("/search")
def search_general(q: str, rows: int = 50):
    if q.isdigit():
        numeric_query = f"id:{q} OR conversation_id:{q} OR text_value:{q}"
    else:
        numeric_query = ""
    
    # dla tekstu
    text_query = f"sender_name_norm:{normalize_sender(q)}~1 OR text:{q}~1"

    # łączymy
    solr_query = " OR ".join(filter(None, [numeric_query, text_query]))

    r = requests.get(f"{SOLR_URL}/select", params={"q": solr_query, "rows": rows})

    j = r.json()
    if "response" not in j:
        return {"error": j.get("error", "Unknown Solr error"), "status_code": r.status_code}

    data = j["response"]
    return {
        "query": q,
        "count": data["numFound"],
        "messages": data["docs"]
    }


@router.patch(
    "/messages/{id}",
    summary="Ręczna korekta text_value wiadomości Diax."
)
def patch_diax_message(
    id: int = Path(..., description="ID wiadomości Diax"),
    text_value: int = Body(..., embed=True, description="Nowa wartość text_value")
):
    try:
        result = patch_diax_message_text_value(
            collection=mongo.db["diax_messages"],
            message_id=id,
            text_value=text_value
        )
        return result

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@router.get(
    "/ranking",
    summary="Pełny ranking diaxowania. Możne uwzględniać zerowe wartości diaxowania lub je filtrować."
)
def diax_ranking(include_zero: bool = True):
    try:
        calculator = DiaxRankingCalculator(
            mongo.db["diax_messages"],
            members_collection=mongo.db["members"]
        )

        result = calculator.calculate()
        ranking = [
            {
                "rank": index,
                "sender_name": item.sender,                
                "total": item.total,
            }
            for index, item in enumerate(result["ranking"], start=1)
        ]

        if not include_zero:
            ranking = [r for r in ranking if r["total"] > 0]
        # ponumeruj ponownie po filtrze
        ranking = [
            {**r, "rank": i}
            for i, r in enumerate(ranking, start=1)
        ]
        
        today = date.today()
        
        return {
            "status": "ok",
            "date": {
                "date_beauty": today.strftime("%Y-%m-%d"),
                "without_separator": today.strftime("%Y%m%d"),
            },
            "players": result["players"],
            "sum_total": result["sum_total"],
            "count": len(ranking),
            "ranking": ranking,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get(
    "/top",
    summary="Ranking nadawców Diax (Top N)"
)
def diax_top(
    limit: int = Query(
        3,
        ge=1,
        le=20,
        description="Ilość pozycji w rankingu (np. 3, 5)"
    )
):
    try:
        top = get_diax_top(
            mongo.db["diax_messages"],
            limit=limit
        )

        return {
            "status": "ok",
            "limit": limit,
            "count": len(top),
            "top": top
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))