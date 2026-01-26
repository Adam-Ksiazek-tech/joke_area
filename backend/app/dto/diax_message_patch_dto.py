# backend/app/dto/diax_message_patch.py
from pydantic import BaseModel, Field

class DiaxMessagePatchDTO(BaseModel):
    text_value: int = Field(
        ...,
        description="Ręcznie ustawiona wartość tekstu"
    )
