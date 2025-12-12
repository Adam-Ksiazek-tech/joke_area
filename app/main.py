from fastapi import FastAPI, HTTPException, Body, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from services.mongo_service import MongoService
from helpers.json_importer import import_json_from_file
from helpers.mongo_helpers import (
    get_messages_by_prefix, get_all_messages, clear_collection,
    get_unique_text_voting
)

app = FastAPI(title="Joke Messages API", description="API do importu i wyszukiwania wiadomości w MongoDB", version="1.0.0")
mongo = MongoService()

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

@app.post("/import-json")
def import_json(file_path: str = "/data/data.json"):
    result = import_json_from_file(file_path, mongo.collection)
    if result["status"] == "error":
        raise HTTPException(status_code=500, detail=result["detail"])
    return JSONResponse(result)

@app.post("/messages/")
def add_message(message: MessageModel = Body(...)):
    try:
        mongo.insert_message(message.dict())
        return {"status": "ok", "id": message.id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/messages/")
def get_messages(prefix: str = "#", limit: int = 50):
    try:
        results = get_messages_by_prefix(mongo.collection, prefix, limit)
        return {"count": len(results), "messages": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/all-messages/", summary="Lista wszystkich wiadomości z paginacją")
def all_messages(limit: int = Query(50, ge=1), offset: int = Query(0, ge=0)):
    """
    Zwraca wszystkie wiadomości z MongoDB.
    Parametry:
    - limit: liczba wiadomości do zwrócenia (domyślnie 50)
    - offset: liczba wiadomości do pominięcia (domyślnie 0)
    """
    try:
        results = get_all_messages(mongo.collection, limit=limit, offset=offset)
        return {"count": len(results), "offset": offset, "limit": limit, "messages": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/clear-messages/", summary="Wyczyść wszystkie wiadomości w kolekcji")
def clear_messages():
    try:
        result = clear_collection(mongo.collection)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@app.get("/unique-texts/", summary="Lista unikalnych tekstów z głosami")
def unique_texts():
    """
    Zwraca listę unikalnych tekstów (#tagów) i listę użytkowników, którzy je wpisali.
    """
    try:
        results = get_unique_text_voting(mongo.collection)
        return {"count": len(results), "results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))