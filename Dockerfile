FROM node:22-alpine

WORKDIR /app

# The backend has no runtime dependencies, so there is nothing to install.
COPY package.json ./
COPY backend backend
COPY assistant assistant
COPY content content

ENV NODE_ENV=production
ENV PORT=8787

EXPOSE 8787

CMD ["node", "backend/server.mjs"]
