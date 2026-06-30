from datetime import date
from fastapi import Query

from fastapi import APIRouter

from dto.lucky_diax_request_dto import LuckyDiaxRequestDTO
from dto.lucky_diax_response_dto import LuckyDiaxResponseDTO
from services.lucky_diax_service import LuckyDiaxService
from helpers.lucky_diax_helper import LuckyDiaxHelper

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

# GET /lucky-diax/participants?draw_date=2026-06-15
@router.get(
    "/participants",
    response_model=LuckyDiaxRequestDTO,
    summary="Zbuduj dane do Lucky Diax z MongoDB"
)
def get_participants(
    draw_date: date = Query(..., description="Data losowania (YYYY-MM-DD)")
):
    return LuckyDiaxHelper.build_request(
        draw_date,
        mongo.db["diax_messages"]
    )

@router.post(
    "/run",
    response_model=LuckyDiaxResponseDTO,
    summary="Wykonaj pełne losowanie Lucky Diax (Mongo → draw → result)"
)
def run(draw_date: date):
    request = LuckyDiaxHelper.build_request(draw_date)
    return LuckyDiaxService.draw(request)