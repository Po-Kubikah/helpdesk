# Один файл описує три образи: migrate, api і web
FROM node:24-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 NPM_CONFIG_UPDATE_NOTIFIER=false

# Спершу лише переліки пакетів. Доки вони не змінилися, Docker бере
# встановлені пакети з кешу, навіть якщо змінився код
FROM base AS manifests
COPY package.json package-lock.json .npmrc ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/

# Збірка обох частин. До готових образів api і web цей етап не потрапляє
FROM manifests AS build
RUN npm ci --ignore-scripts && npm cache clean --force
COPY . .
RUN npx -w apps/api prisma generate
# Адреса потрапляє в код сторінки, тому потрібна вже під час збірки
ARG NEXT_PUBLIC_LIVE_URL=http://localhost:3000
RUN npm run build

# Накочує міграції й завершується
FROM build AS migrate
# Рушій міграцій завантажуємо зараз, а не під час кожного запуску
RUN npm rebuild @prisma/engines esbuild
USER node
WORKDIR /app/apps/api
CMD ["npx", "prisma", "migrate", "deploy"]

FROM manifests AS api
ENV NODE_ENV=production
RUN npm ci --omit=dev --ignore-scripts -w apps/api && npm cache clean --force
COPY --from=build /app/apps/api/dist apps/api/dist
USER node
WORKDIR /app/apps/api
CMD ["node", "dist/main.js"]

FROM manifests AS web
ENV NODE_ENV=production
RUN npm ci --omit=dev --ignore-scripts -w apps/web && npm cache clean --force
COPY --from=build /app/apps/web/next.config.ts apps/web/
COPY --from=build --chown=node:node /app/apps/web/.next apps/web/.next
USER node
WORKDIR /app/apps/web
CMD ["npx", "next", "start", "-p", "3001"]
