from fastapi import APIRouter, HTTPException, Body, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from services.mongo_service import MongoService
from helpers.json_importer import import_json_from_file
from helpers.mongo_helpers import (
    get_messages_by_prefix,
    get_all_messages,
    clear_collection,
    get_unique_text_voting,
)
from helpers.member_helpers import (
    import_members_from_json,
    get_all_members,
    get_members_count,
)

router = APIRouter(
    prefix="/jokes",
    tags=["joke-area"]
)

mongo = MongoService()


# ===== MODELE =====

class SenderModel(BaseModel):
    player_id: int
    name: str
    avatar: str


class MessageModel(BaseModel):
    id: int
    conversationId: int
    text: str
    date: str
    sender: SenderModel
    repliedTo: dict | None = None


# ===== ENDPOINTY =====

@router.post("/import-json")
def import_json(file_path: str = "/data/input/data.json"):
    result = import_json_from_file(file_path, mongo.collection)
    if result["status"] == "error":
        raise HTTPException(status_code=500, detail=result["detail"])
    return JSONResponse(result)


@router.post("/messages/")
def add_message(message: MessageModel = Body(...)):
    try:
        mongo.insert_message(message.dict())
        return {"status": "ok", "id": message.id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/messages/")
def get_messages(prefix: str = "#", limit: int = 50):
    try:
        results = get_messages_by_prefix(mongo.collection, prefix, limit)
        return {"count": len(results), "messages": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/all-messages/", summary="Lista wszystkich wiadomości z paginacją")
def all_messages(limit: int = Query(50, ge=1), offset: int = Query(0, ge=0)):
    try:
        results = get_all_messages(mongo.collection, limit=limit, offset=offset)
        return {
            "count": len(results),
            "offset": offset,
            "limit": limit,
            "messages": results,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/clear-messages/", summary="Wyczyść wszystkie wiadomości w kolekcji")
def clear_messages():
    try:
        return clear_collection(mongo.collection)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/unique-texts/", summary="Lista unikalnych tekstów z głosami")
def unique_texts():
    try:
        results = get_unique_text_voting(mongo.collection)
        return {"count": len(results), "results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/members/", summary="Import members.json do MongoDB")
def import_members(file_path: str = "/data/input/members.json", clear_before: bool = False):
    try:
        inserted = import_members_from_json(
            mongo.db["members"],
            file_path=file_path,
            clear_before=clear_before,
        )
        return {"status": "ok", "inserted": inserted}
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Nie znaleziono pliku JSON")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/members/", summary="Lista wszystkich członków")
def list_members(limit: int = Query(50, ge=1, le=1000), offset: int = Query(0, ge=0)):
    try:
        members = get_all_members(
            mongo.db["members"],
            limit=limit,
            offset=offset,
        )

        total = get_members_count(mongo.db["members"])

        return {
            "count": len(members),
            "total": total,
            "offset": offset,
            "limit": limit,
            "members": members,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
