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

##