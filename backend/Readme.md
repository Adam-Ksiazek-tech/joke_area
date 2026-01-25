# Świąteczna Strefa Śmiechu

Aplikacja pobirająca JSON.
Wpisuje dane do mongoDB.
Generuje rekord z sumą głosów na danego uczestnika.

## Jak uruchomić

docker-compose up --build

## Po starcie

Python odczyta data/data.json

zwaliduje przez Pydantic

zapisze do MongoDB na porcie 27018

w kolekcji jokesdb.jokes

## Mongo

mongodb://root:example@localhost:27018/

### Mongo Express

http://localhost:8082

## Przydatne komendy

docker-compose up -d mongo_express

docker-compose logs -f mongo_express

## FastAPI

http://localhost:8000

## Import JSON do Mongo:

POST http://localhost:8000/import-json

# Pobieranie wiadomości zaczynających się od #:

GET http://localhost:8000/messages/?prefix=#

## Swagger

http://localhost:8000/docs

### Mongo
#### usunięcie indexu

docker exec -it joke_mongodb mongosh \
  -u root \
  -p example \
  --port 27018

use jokes

show collections

db.diax_messages.getIndexes()

db.diax_messages.dropIndex("conversationId_1")
