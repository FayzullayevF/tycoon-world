# Har qanday konteyner hosting uchun (Northflank, Koyeb, Fly va h.k.)
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server ./server
COPY public ./public
EXPOSE 8080
# 256 MB konteyner: V8 xotirani chegaralangan holda tozalab turadi
CMD ["node", "--max-old-space-size=150", "--max-semi-space-size=8", "server/index.js"]
