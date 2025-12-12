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

    def insert_messages(self, messages: List[Dict]):
        if not messages:
            return

        for msg in messages:
            msg_id = msg.get("id")
            self.collection.update_one(
                {"id": msg_id},
                {"$set": msg},
                upsert=True
            )
