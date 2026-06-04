# Docker Development Workflow

## Building a Docker Image

A Dockerfile defines how to build a container image. Each instruction creates a layer in the image.

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

Build the image with:

```bash
docker build -t myapp:latest .
```

## Docker Compose for Multi-Container Applications

Use `docker-compose.yml` to define and run multiple containers as a single service.

```yaml
version: "3.8"
services:
  web:
    build: .
    ports:
      - "3000:3000"
    depends_on:
      - db
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/mydb

  db:
    image: postgres:16
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=mydb

volumes:
  pgdata:
```

## Managing Containers and Volumes

List running containers with `docker ps`. Stop a container with `docker stop <id>`. Remove stopped containers with `docker container prune`.

Volumes persist data beyond the container lifecycle. Create a volume with `docker volume create mydata` and mount it in your compose file.

## Networking

Docker creates a default network for compose services. Containers can communicate using service names as hostnames. For custom networks:

```bash
docker network create mynet
docker run --network mynet --name app myapp:latest
```

For more information, refer to the [Docker documentation](https://docs.docker.com/reference/).
