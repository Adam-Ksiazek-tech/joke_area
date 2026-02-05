FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

# uruchomienie produkcji
# CMD ["npm", "run", "start"]

# uruchomienie dev
CMD ["npm", "run", "start"]
