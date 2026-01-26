from typing import List, Dict, Optional
import re
from datetime import datetime


def get_diax_messages(
    collection,
    sender_name: Optional[str] = None,
    limit: int = 50,
    offset: int = 0
) -> List[Dict]:

    query = {}

    if sender_name:
        query["sender.name"] = sender_name

    cursor = (
        collection
        .find(query, {"_id": 0})
        .skip(offset)
        .limit(limit)
        .sort("conversationId", 1)
    )

    return list(cursor)

def get_diax_by_sender(
    collection,
    sender_query: str
) -> List[Dict]:

    regex = re.compile(sender_query, re.IGNORECASE)

    cursor = (
        collection
        .find(
            {"sender.name": regex},
            {"_id": 0}
        )
        .sort("conversationId", 1)
    )

    return list(cursor)




def patch_diax_message_text_value(
    collection,
    message_id: int,
    text_value: int
) -> dict:
    # WALIDACJA DOMENOWA
    if text_value < 0 or text_value > 1000:
        raise ValueError("text_value must be between 0 and 1000")

    doc = collection.find_one({"id": message_id})
    if not doc:
        raise ValueError(f"Message with id={message_id} not found")

    result = collection.update_one(
        {"id": message_id},
        {
            "$set": {
                "text_value": text_value,
                "text_value_manual": True,
                "text_value_updated_at": datetime.utcnow()
            }
        }
    )

    return {
        "status": "ok",
        "id": message_id,
        "text_value": text_value,
        "manual": True,
        "modified": result.modified_count == 1
    }
