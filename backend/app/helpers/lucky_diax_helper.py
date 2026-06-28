from datetime import date

from dto.lucky_diax_request_dto import LuckyDiaxRequestDTO, ParticipantDTO
from helpers.diax_text_parser import calculate_text_value




class LuckyDiaxHelper:

    @staticmethod
    def build_request(draw_date: date, collection) -> LuckyDiaxRequestDTO:

        collection = mongo.db["diax_messages"]

        ranking: dict[str, int] = {}

        for doc in collection.find({}):
            sender = doc.get("sender", {}).get("name", "Unknown")
            text = doc.get("text", "")

            value = calculate_text_value(text)
            ranking[sender] = ranking.get(sender, 0) + value

        participants = [
            ParticipantDTO(name=name, points=points)
            for name, points in sorted(
                ranking.items(),
                key=lambda x: x[1],
                reverse=True
            )
        ]

        return LuckyDiaxRequestDTO(
            draw_date=draw_date,
            participants=participants
        )