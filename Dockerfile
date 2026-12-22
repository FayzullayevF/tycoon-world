# Har qanday konteyner hosting uchun (Northflank, Koyeb, Fly va h.k.)
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server ./server
COPY public ./public
EXPOSE 8080
CMD ["node", "server/index.js"]
