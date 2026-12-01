FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src

USER node
EXPOSE 4000

# Apply pending migrations, then start the server.
CMD ["sh", "-c", "node src/db/migrate.js && exec node src/server.js"]
