from pymongo import MongoClient
import os
from typing import List, Dict

class MongoService:
    def __init__(self):
        uri = os.getenv("MONGO_URI")
        db_name = os.getenv("MONGO_DB", "jokes")
        collection_name = os.getenv("MONGO_COLLECTION", "messages")

        self.client = MongoClient(uri)
        self.db = self.client[db_name]
        self.collection = self.db[collection_name]

    def insert_message(self, message: Dict):
        if not message:
            return

        msg_id = message.get("id")
        self.collection.update_one(
            {"id": msg_id},  # upsert po id
            {"$set": message},
            upsert=True
        )

    def insert_messages(self, messages: List[Dict]):
        for msg in messages:
            self.insert_message(msg)

    def find_by_text_prefix(self, prefix: str) -> List[Dict]:
        query = {"text": {"$regex": f"^{prefix}"}}
        return list(self.collection.find(query))
