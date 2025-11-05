FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
COPY knexfile.ts ./
COPY tsconfig.json ./

RUN npm install

COPY . .

RUN npx knex migrate:latest

CMD ["npm", "start"]