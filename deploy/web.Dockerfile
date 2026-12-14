# Stage 1: build the React app
FROM node:24-alpine AS build
WORKDIR /web
COPY projectsoftwareengineeringfrontend/package*.json ./
RUN npm ci
COPY projectsoftwareengineeringfrontend/ ./
RUN npm run build

# Stage 2: serve it with nginx (the build tools are not in the final image)
FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /web/dist /usr/share/nginx/html
