from dataclasses import dataclass
from typing import Dict

@dataclass
class MemberDTO:
    player_id: int
    name: str
    score: int
    rank: int
    won_battles: int

    @staticmethod
    def from_dict(data: Dict):
        return MemberDTO(
            player_id=data.get("player_id"),
            name=data.get("name"),
            score=data.get("score"),
            rank=data.get("rank"),
            won_battles=data.get("won_battles")
        )
