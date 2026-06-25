FROM node:20-alpine
WORKDIR /app
COPY hocuspocus-server/package*.json ./
RUN npm ci
COPY hocuspocus-server ./
COPY prisma ./prisma
RUN npx prisma generate --schema=./prisma/schema.prisma
RUN npm run build
EXPOSE 1234
CMD ["npm", "start"]
