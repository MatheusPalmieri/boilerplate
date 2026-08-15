---
title: Infra — Docker Compose
area: infra
updated: 2026-08-12
---

## Visão geral

`docker-compose.yml` na raiz sobe apenas o PostgreSQL — `app/` e `api/` rodam localmente via `bun run dev`, fora de container (dev loop mais rápido).

```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: boilerplate
      POSTGRES_PASSWORD: boilerplate
      POSTGRES_DB: boilerplate
    ports:
      - "5436:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

Porta `5436` (não a padrão `5432`) para não colidir com outro Postgres local rodando na máquina do desenvolvedor.

## Comandos

```bash
docker compose up -d      # sobe o Postgres em background
docker compose down       # para os containers, mantém o volume
docker compose down -v    # para e apaga o volume (reseta o banco)
```

`api/.env.example` já aponta para essas credenciais/porta — copie para `api/.env` sem editar nada, a menos que tenha trocado o compose.

## Renomeando

Se o projeto for renomeado (ver seção "Renomeando" do `README.md` raiz), atualize `POSTGRES_USER`/`PASSWORD`/`DB` aqui e a `DATABASE_URL` correspondente em `api/.env.example`.
