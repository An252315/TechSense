---
title: Docker Quick Start
---

# Docker Quick Start

## Build an Image

Create a `Dockerfile` in your project root:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["node", "index.js"]
```

Then build the image:

```bash
docker build -t my-app .
```

## Run a Container

```bash
docker run -p 3000:3000 my-app
```

## Docker Compose

Use `docker-compose.yml` to define multi-container applications:

```yaml
version: "3"
services:
  web:
    build: .
    ports:
      - "3000:3000"
  db:
    image: postgres:15
    volumes:
      - db-data:/var/lib/postgresql/data
```

For more information, visit the [Docker documentation](https://docs.docker.com).
