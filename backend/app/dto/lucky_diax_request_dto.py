from datetime import date

from pydantic import BaseModel


class ParticipantDTO(BaseModel):
    name: str
    points: int


class LuckyDiaxRequestDTO(BaseModel):
    draw_date: date
    participants: list[ParticipantDTO]