# NextJS

## Tworzenie NextJS

Tworzenie w dockerze
1. utwórz folder tymczasowy
mkdir ~/tmp_next
cd ~/tmp_next
2. komenda
docker run --rm -it -v $(pwd):/app -w /app node:20-alpine npx create-next-app@latest .

będzie: TypeScript, ESLint, Tailwind CSS, App Router

```
docker run --rm -it \
  -v $(pwd)/frontend:/app \
  -w /app \
  node:20-alpine \
  npx create-next-app@latest .
```

3. skopiuj wygenerowane pliki

cp -r . ~/projects/python_udemy/foe/joke_area/frontend/

## logi

docker-compose logs -f joke_frontend
docker-compose logs -f joke_app