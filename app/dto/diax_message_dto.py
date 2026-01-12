from dataclasses import dataclass
from typing import Dict

from helpers.diax_text_parser import calculate_text_value
from helpers.solr_helpers import normalize_sender

@dataclass
class DiaxMessageDTO:
    id: int
    conversationId: int
    text: str
    text_value: int
    date: str
    sender_name: str
    sender_player_id: str

    @staticmethod
    def from_dict(data: Dict) -> "DiaxMessageDTO":
        sender = data.get("sender", {})
        text = data.get("text", "")

        return DiaxMessageDTO(
            id=data["id"],
            conversationId=data["conversationId"],
            text=text,
            text_value=calculate_text_value(text),
            date=data.get("date", ""),
            sender_name=sender.get("name", ""),
            sender_player_id=sender.get("player_id", ""),
        )

    def to_mongo(self) -> Dict:
        """
        Dokument w formacie pod MongoDB
        """
        return {
            "id": self.id,
            "conversationId": self.conversationId,
            "text": self.text,
            "text_value": self.text_value,
            "date": self.date,
            "sender": {
                "name": self.sender_name,
                "player_id": self.sender_player_id,
            },
            "version": "v1.0.0"
        }

    def to_solr(self) -> Dict:
        return {
            "id": str(self.id),
            "sender_name": self.sender_name,
            "sender_name_norm": normalize_sender(self.sender_name),
            "text": self.text,
            "text_value": self.text_value,
            "conversation_id": self.conversationId,
        }
