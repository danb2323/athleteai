FROM node:20-alpine
WORKDIR /app

RUN apk add --no-cache openssl

# Install deps first for better layer caching
COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev

# Prisma needs the schema present to generate the client at build time
COPY prisma ./prisma
RUN npx prisma generate

COPY . .

EXPOSE 5000
# Run migrations on container start, then boot the server.
CMD ["sh", "-c", "npx prisma migrate deploy && node src/server.js"]
