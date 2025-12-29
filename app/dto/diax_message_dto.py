from dataclasses import dataclass
from typing import Dict


@dataclass
class DiaxMessageDTO:
    id: int
    conversationId: int
    text: str
    date: str
    sender_name: str

    @staticmethod
    def from_dict(data: Dict) -> "DiaxMessageDTO":
        sender = data.get("sender", {})

        return DiaxMessageDTO(
            id=data["id"],
            conversationId=data["conversationId"],
            text=data.get("text", ""),
            date=data.get("date", ""),
            sender_name=sender.get("name", ""),
        )

    def to_mongo(self) -> Dict:
        """
        Dokument w formacie pod MongoDB
        """
        return {
            "id": self.id,
            "conversationId": self.conversationId,
            "text": self.text,
            "date": self.date,
            "sender": {
                "name": self.sender_name
            }
        }
