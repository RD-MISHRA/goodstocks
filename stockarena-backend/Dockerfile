FROM node:20-alpine

WORKDIR /app

# Install deps first for better layer caching.
COPY package*.json ./
RUN npm install --omit=dev

COPY . .

EXPOSE 4000

# Load a year of history (skipped if already populated), then start the server.
CMD ["sh", "-c", "node src/db/backfillHistory.js && node server.js"]
