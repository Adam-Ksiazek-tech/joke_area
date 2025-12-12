from pydantic import BaseModel
from typing import Optional, Dict, Any

class MessageDTO(BaseModel):
    id: int
    conversationId: int
    text: str
    date: str
    sender: Dict[str, Any]
    repliedTo: Optional[Dict[str, Any]] = None
    __class__: Optional[str] = None