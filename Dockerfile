# Build stage: compile React app
FROM node:20-alpine AS build
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --no-audit --no-fund

# Copy source and build
COPY . .
RUN npm run build

# Serve stage: lightweight Nginx serving static files
FROM nginx:1.25-alpine

# Remove default config and add SPA-friendly config on port 8080
RUN rm -f /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html

# Nginx config with SPA fallback to index.html and Cloud Run port 8080
RUN printf 'server {\n  listen 8080;\n  server_name _;\n  root /usr/share/nginx/html;\n  index index.html;\n  location / {\n    try_files $uri /index.html;\n  }\n}\n' > /etc/nginx/conf.d/react.conf

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
