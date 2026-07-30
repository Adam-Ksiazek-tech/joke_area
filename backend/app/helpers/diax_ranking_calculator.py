from datetime import datetime
from typing import Dict, List, Optional

from helpers.diax_text_parser import calculate_text_value
from dto.diax_ranking_entry_dto import DiaxRankingEntryDTO
from helpers.member_helpers import append_missing_members_to_ranking


class DiaxRankingCalculator:
    """
    Odpowiada wyłącznie za liczenie rankingu Diax.
    Jedno źródło prawdy.
    """

    def __init__(
        self,
        collection,
        *,
        members_collection=None,
        query: Optional[dict] = None,
        algorithm: str = "text_value_v1",
    ):
        self.collection = collection
        self.members_collection = members_collection
        self.query = query or {}
        self.algorithm = algorithm

        self._ranking: Dict[str, int] = {}
        self._sum_total: int = 0
        self._messages_count: int = 0
        self._calculated_at: Optional[datetime] = None

    # ---------- API PUBLICZNE ----------

    def calculate(self) -> dict:
        self._reset()
        self._iterate_messages()
        self._calculated_at = datetime.utcnow()
        return self._build_result()

    # ---------- METODY WEWNĘTRZNE ----------

    def _reset(self) -> None:
        self._ranking.clear()
        self._sum_total = 0
        self._messages_count = 0

    def _iterate_messages(self) -> None:
        for doc in self.collection.find(self.query):
            self._messages_count += 1

            sender = doc.get("sender", {}).get("name") or "Unknown"
            text = doc.get("text", "")

            value = calculate_text_value(text)

            self._ranking[sender] = self._ranking.get(sender, 0) + value
            self._sum_total += value

    def _build_result(self) -> dict:
        sorted_ranking = sorted(
            self._ranking.items(),
            key=lambda x: x[1],
            reverse=True
        )

        ranking: List[DiaxRankingEntryDTO] = [
            DiaxRankingEntryDTO(sender=sender, total=total)
            for sender, total in sorted_ranking
        ]

        # 🔥 dopięcie members (0 punktów)
        if self.members_collection is not None:
            ranking = append_missing_members_to_ranking(
                ranking,
                self.members_collection
            )

        return {
            "sum_total": self._sum_total,
            "players": len(ranking),
            "messages_count": self._messages_count,
            "algorithm": self.algorithm,
            "calculated_at": self._calculated_at,
            "ranking": ranking,
        }