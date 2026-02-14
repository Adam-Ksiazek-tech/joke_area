from typing import List, Dict
from dto.diax_message_dto import DiaxMessageDTO


def get_diax_top(
    collection,
    limit: int = 3
) -> List[Dict]:
    """
    Zwraca ranking nadawców Diax (top N).
    Grupowanie po sender_player_id (fallback: sender_name)
    """

    # bezpieczeństwo
    limit = max(1, min(limit, 20))

    ranking: Dict[str, Dict] = {}

    for doc in collection.find({}):
        msg = DiaxMessageDTO.from_dict(doc)

        key = msg.sender_player_id or msg.sender_name

        if key not in ranking:
            ranking[key] = {
                "sender_name": msg.sender_name,
                "player_id": msg.sender_player_id,
                "total": 0,
            }

        ranking[key]["total"] += msg.text_value

        
        # print("RAW DOC:", doc.get("id"), doc.get("sender"), doc.get("text_value"), "msg:", msg.text_value)

    # sortowanie malejąco po total
    sorted_ranking = sorted(
        ranking.values(),
        key=lambda x: x["total"],
        reverse=True
    )

    # print(f"\nsorted_ranking: {sorted_ranking}")

    # top N + rank
    return [
        {
            "rank": idx + 1,
            **item
        }
        for idx, item in enumerate(sorted_ranking[:limit])
    ]
