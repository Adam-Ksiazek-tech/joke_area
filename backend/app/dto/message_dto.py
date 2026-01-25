from dataclasses import dataclass
from typing import Dict, Optional

@dataclass
class SenderDTO:
    player_id: int
    name: str
    avatar: str

@dataclass
class MessageDTO:
    id: int
    conversationId: int
    text: str
    date: str
    sender: SenderDTO
    repliedTo: Optional[Dict] = None

    @staticmethod
    def from_dict(data: Dict):
        sender_data = data.get("sender", {})
        sender = SenderDTO(
            player_id=sender_data.get("player_id"),
            name=sender_data.get("name"),
            avatar=sender_data.get("avatar")
        )
        return MessageDTO(
            id=data.get("id"),
            conversationId=data.get("conversationId"),
            text=data.get("text"),
            date=data.get("date"),
            sender=sender,
            repliedTo=data.get("repliedTo")
        )
