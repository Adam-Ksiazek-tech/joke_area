from datetime import date

from pydantic import BaseModel


class LuckyDiaxResponseDTO(BaseModel):
    draw_date: date
    draw_date_number: int
    total_points: int
    checksum: int
    participants_count: int
    winner_index: int
    winner: str