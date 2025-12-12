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

def get_all_messages(collection: Collection, limit: int = 50) -> List[dict]:
    """
    Pobiera wszystkie wiadomości z kolekcji, maksymalnie 'limit'.
    """
    results = list(collection.find().limit(limit))
    for doc in results:
        doc["_id"] = str(doc["_id"])
    return results
