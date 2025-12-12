from helpers.json_loader import JSONLoader
from services.mongo_service import MongoService
from dto.message_dto import MessageDTO

def main():
    print("Wczytywanie JSON...")
    data = JSONLoader.load("/data/data.json")

    print(f"Wczytano {len(data)} wpisów")

    # Walidacja + konwersja DTO → dict
    validated = []
    for entry in data:
        try:
            dto = MessageDTO(**entry)
            validated.append(dto.dict())
        except Exception as e:
            print(f"❌ Błąd DTO: {e}")

    print(f"Poprawnych obiektów: {len(validated)}")

    mongo = MongoService()
    mongo.insert_messages(validated)

    print("✅ Dane zostały wstawione do MongoDB.")

if __name__ == "__main__":
    main()
