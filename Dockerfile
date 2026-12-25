# Multi-stage build so Cloud Run deployments always build fresh static output
# from source and never package a stale local dist/ directory.
FROM node:22-alpine AS build

RUN apk add --no-cache python3

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --maxsockets=4

COPY index.html vite.config.js ./
COPY src/ ./src/
COPY public/ ./public/
COPY scripts/ ./scripts/
COPY docs/feature-map.md ./docs/feature-map.md
COPY evidence-bundles/ ./evidence-bundles/

RUN UV_THREADPOOL_SIZE=4 GOMAXPROCS=4 npm run build

FROM --platform=linux/amd64 nginx:stable-alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
