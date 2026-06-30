from dto.lucky_diax_request_dto import LuckyDiaxRequestDTO
from dto.lucky_diax_response_dto import LuckyDiaxResponseDTO


class LuckyDiaxService:

    @staticmethod
    def draw(request: LuckyDiaxRequestDTO) -> LuckyDiaxResponseDTO:

        participants = request.ranking
        print (f"\participants: {participants}")


        total_points = sum(p.total for p in participants)
        date_number = int(request.date.without_separator)
        checksum = total_points + date_number

        # zabezpieczenie przed pustą listą
        if not participants:
            raise ValueError("Ranking is empty")
        

        winner_index = checksum % len(participants)

        winner = participants[winner_index].sender_name

        return LuckyDiaxResponseDTO(
            draw_date=request.date.date_beauty,
            draw_date_number=date_number,
            total_points=total_points,
            checksum=checksum,
            participants_count=len(participants),
            winner_index=winner_index,
            winner=winner,
        )