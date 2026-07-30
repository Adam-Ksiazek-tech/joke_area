import json
from pymongo.collection import Collection

from dto.member_dto import MemberDTO
from dto.diax_ranking_entry_dto import DiaxRankingEntryDTO

from typing import List, Dict

def import_members_from_json(
    collection: Collection,
    file_path: str,
    clear_before: bool = False
) -> int:
    """
    Importuje members.json do MongoDB.
    Zapisuje tylko: player_id, name, score, rank, won_battles
    Zwraca liczbę zapisanych rekordów.
    """

    with open(file_path, "r", encoding="utf-8") as f:
        raw_data = json.load(f)

    if not isinstance(raw_data, list):
        raise ValueError("JSON musi być listą obiektów")

    members: List[dict] = []

    for item in raw_data:
        dto = MemberDTO.from_dict(item)

        # opcjonalna walidacja minimalna
        if None in dto.__dict__.values():
            continue

        members.append(dto.__dict__)

    if clear_before:
        collection.delete_many({})

    if not members:
        return 0

    result = collection.insert_many(members)
    return len(result.inserted_ids)

def get_all_members(collection: Collection, limit: int = 100, offset: int = 0) -> List[Dict]:
    """
    Zwraca rekordy z kolekcji members z paginacją.
    limit: maksymalna liczba rekordów
    offset: liczba rekordów do pominięcia
    """
    cursor = collection.find().skip(offset).limit(limit)
    members = []
    for doc in cursor:
        doc["_id"] = str(doc["_id"])  # konwersja ObjectId na string
        members.append(doc)
    return members

def get_members_count(collection: Collection) -> int:
    """
    Zwraca całkowitą liczbę dokumentów w kolekcji members
    """
    return collection.count_documents({})

def append_missing_members_to_ranking(
    ranking: List[DiaxRankingEntryDTO],
    members_collection,
) -> List[DiaxRankingEntryDTO]:
    """
    Dopisuje do rankingu members,
    którzy nie mają żadnych punktów diaxowania.
    """

    # 🔴 TO JEST TWÓJ FIX 500
    if members_collection is None:
        return ranking

    ranked_senders = {
        item.sender.strip().lower()
        for item in ranking
    }

    members_cursor = members_collection.find(
        {},
        {"_id": 0}
    )

    members = [
        MemberDTO.from_dict(doc)
        for doc in members_cursor
    ]

    missing_members: List[DiaxRankingEntryDTO] = []

    for member in members:

        if not member.name:
            continue

        normalized_name = member.name.strip().lower()

        if normalized_name not in ranked_senders:
            missing_members.append(
                DiaxRankingEntryDTO(
                    sender=member.name,
                    total=0
                )
            )

    missing_members.sort(
        key=lambda x: x.sender.lower()
    )

    return ranking + missing_members