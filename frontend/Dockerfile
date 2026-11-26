FROM node:24.10.0-alpine AS build
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build
FROM mcr.microsoft.com/playwright:v1.65.1-noble AS browser
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
FROM alpine:3.24.2
RUN apk upgrade --no-cache && apk add --no-cache nginx=1.30.7-r0
COPY infrastructure/nginx/nginx.conf /etc/nginx/nginx.conf
COPY infrastructure/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
COPY infrastructure/nginx/swagger-initializer.js /usr/share/nginx/html/swagger-ui/swagger-initializer.js
USER 101
ENTRYPOINT ["nginx", "-g", "daemon off;"]
