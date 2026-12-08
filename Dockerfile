FROM node:22-alpine

WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.25.0 --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
COPY server ./server
RUN pnpm build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "server/index.js"]
