from datetime import date
from pydantic import BaseModel


class DateDTO(BaseModel):
    date_beauty: date
    without_separator: str


class RankingItemDTO(BaseModel):
    rank: int
    sender_name: str
    total: int


class LuckyDiaxRequestDTO(BaseModel):
    status: str
    date: DateDTO
    players: int
    sum_total: int
    count: int
    ranking: list[RankingItemDTO]