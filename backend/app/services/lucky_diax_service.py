from dto.lucky_diax_request_dto import LuckyDiaxRequestDTO
from dto.lucky_diax_response_dto import LuckyDiaxResponseDTO


class LuckyDiaxService:

    @staticmethod
    def draw(request: LuckyDiaxRequestDTO) -> LuckyDiaxResponseDTO:

        total_points = sum(
            participant.points
            for participant in request.participants
        )

        date_number = int(request.draw_date.strftime("%Y%m%d"))

        checksum = total_points + date_number

        winner_index = checksum % len(request.participants)

        winner = request.participants[winner_index].name

        return LuckyDiaxResponseDTO(
            draw_date=request.draw_date,
            draw_date_number=date_number,
            total_points=total_points,
            checksum=checksum,
            participants_count=len(request.participants),
            winner_index=winner_index,
            winner=winner,
        )