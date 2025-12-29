from pymongo.collection import Collection
from typing import List

def get_messages_by_prefix(collection: Collection, prefix: str = "#", limit: int = 50) -> List[dict]:
    """
    Pobiera wiadomości, których pole 'text' zaczyna się od prefixu.
    Zwraca maksymalnie 'limit' rekordów.
    """
    results = list(collection.find({"text": {"$regex": f"^{prefix}"}}).limit(limit))
    for doc in results:
        doc["_id"] = str(doc["_id"])
    return results

def get_all_messages(collection: Collection, limit: int = 50, offset: int = 0) -> List[dict]:
    """
    Pobiera wszystkie wiadomości z kolekcji z paginacją.
    Konwertuje _id na string.
    """
    cursor = collection.find().skip(offset).limit(limit)
    results = []
    for doc in cursor:
        doc["_id"] = str(doc["_id"])
        results.append(doc)
    return results

def clear_collection(collection: Collection) -> dict:
    """
    Czyści całą kolekcję MongoDB.
    """
    deleted_count = collection.delete_many({}).deleted_count
    return {"status": "ok", "deleted_count": deleted_count}

def get_unique_text_voting(collection: Collection) -> list[dict]:
    """
    Zwraca listę unikalnych #tagów i listę użytkowników, którzy je wpisali.
    Obsługuje wiele tagów w jednym polu text (oddzielonych newline).
    """

    pipeline = [
        # 1. rozbij text na linie
        {
            "$addFields": {
                "tags": { "$split": ["$text", "\n"] }
            }
        },

        # 2. każdy tag jako osobny dokument
        { "$unwind": "$tags" },

        # 3. trim spacji
        {
            "$addFields": {
                "tag": { "$trim": { "input": "$tags" } }
            }
        },

        # 4. tylko tagi zaczynające się od #
        {
            "$match": {
                "tag": { "$regex": "^#" }
            }
        },

        # 5. grupowanie
        {
            "$group": {
                "_id": "$tag",
                "vouting": { "$addToSet": "$sender.name" }
            }
        },

        # 6. format wyjścia
        {
            "$project": {
                "_id": 0,
                "uniq_player_name": "$_id",
                "vouting": 1,
                "count": { "$size": "$vouting" }
            }
        },

        # 7. sortowanie po liczbie głosów
        {
            "$sort": { "count": -1 }
        }
    ]

    results = list(collection.aggregate(pipeline))
    return results

def get_unique_text_voting_v1(collection) -> list[dict]:
    """
    Zwraca listę unikalnych tekstów (#tagów) i użytkowników, którzy je napisali.
    Format: {"uniq_player_name": "#Bogusia", "vouting": ["Kris.74", "aatib"], "count": 2}
    Wynik jest posortowany po liczbie głosów malejąco.
    """
    pipeline = [
        {"$match": {"text": {"$regex": "^#"}}},  # tylko teksty zaczynające się od #
        {"$group": {
            "_id": "$text",
            "vouting": {"$addToSet": "$sender.name"}  # unikalne nazwy
        }},
        {"$project": {
            "uniq_player_name": "$_id",
            "vouting": 1,
            "count": {"$size": "$vouting"},  # liczba głosów
            "_id": 0
        }},
        {"$sort": {"count": -1}}  # sortowanie malejąco po liczbie głosów
    ]
    
    results = list(collection.aggregate(pipeline))
    return results