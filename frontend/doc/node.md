# NodeJS

## Instalowanie nowych paczek

mając NodeJS tylko w dockerze

docker run --rm -it \
  -v $(pwd)/frontend:/app \
  -w /app \
  node:20-alpine \
  npm install antd purify-html

## Zbudowanie Frontendu od nowa

Po dodaniu package.json

docker-compose build --no-cache joke_frontend