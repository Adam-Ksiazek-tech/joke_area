from typing import List, Dict, Optional
import re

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