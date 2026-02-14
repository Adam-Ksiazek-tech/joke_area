from dataclasses import dataclass
from typing import Dict

from helpers.diax_text_parser import calculate_text_value
from helpers.solr_helpers import normalize_sender
from helpers.diax_date_helper import DiaxDateParser

@dataclass
class DiaxMessageDTO:
    id: int
    conversationId: int
    text: str
    text_value: int

     # DATE
    date_raw: str
    date_beauty: str
    date_iso: str

    # SENDER    
    sender_name: str
    sender_player_id: str

    @staticmethod
    def from_dict(data: Dict) -> "DiaxMessageDTO":
        sender = data.get("sender", {})
        text = data.get("text", "")
        raw_date = data.get("date", "")
        date_parser = DiaxDateParser(raw_date).parse()

        return DiaxMessageDTO(
            id=data["id"],
            conversationId=data["conversationId"],
            text=text,

            # text_value=calculate_text_value(text),
            text_value = int(
                data["text_value"]
                if "text_value" in data
                else calculate_text_value(text)
            ),

            date_raw=date_parser.date_raw,
            date_beauty=date_parser.date_beauty,
            date_iso=date_parser.date_iso,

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

            "date_raw": self.date_raw,
            "date_beauty": self.date_beauty,
            "date_iso": self.date_iso,

            "sender": {
                "name": self.sender_name,
                "player_id": self.sender_player_id,
            }            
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

@dataclass
class DiaxMessageImportDTO:
    id: int
    conversationId: int
    text: str
    text_value: int

    @staticmethod
    def from_json(data: Dict) -> "DiaxMessageImportDTO":
        text = data.get("text", "")
        return DiaxMessageImportDTO(
            id=data["id"],
            conversationId=data["conversationId"],
            text=text,
            text_value=calculate_text_value(text),
        )
    

@dataclass
class DiaxMessageReadDTO:
    id: int
    conversationId: int
    text: str
    text_value: int

    @staticmethod
    def from_mongo(data: Dict) -> "DiaxMessageReadDTO":
        return DiaxMessageReadDTO(
            id=data["id"],
            conversationId=data["conversationId"],
            text=data.get("text", ""),
            text_value=int(data.get("text_value", 0)),
        )