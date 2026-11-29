# Build the Edu-pulse frontend, then serve the static files with nginx.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Optional build-time settings (see .env.example)
ARG VITE_API_URL=""
ARG VITE_POWERBI_URL=""
ENV VITE_API_URL=$VITE_API_URL VITE_POWERBI_URL=$VITE_POWERBI_URL
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
