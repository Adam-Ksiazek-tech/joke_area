from datetime import date
from fastapi import Query

from fastapi import APIRouter

from dto.lucky_diax_request_dto import LuckyDiaxRequestDTO
from dto.lucky_diax_response_dto import LuckyDiaxResponseDTO
from services.lucky_diax_service import LuckyDiaxService


from services.mongo_service import MongoService

router = APIRouter(
    prefix="/lucky-diax",
    tags=["Lucky-Diax"]
)

mongo = MongoService()

@router.post(
    "/draw",
    response_model=LuckyDiaxResponseDTO,
    summary="Wykonuje losowanie."
)
async def draw(request: LuckyDiaxRequestDTO):
    return LuckyDiaxService.draw(request)

