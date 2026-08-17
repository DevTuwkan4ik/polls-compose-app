<p align="right"><a href="README.md">🇷🇺 Русский</a> · 🇬🇧 <b>English</b></p>

# 🗳️ polls-compose-app

A small poll API (create a poll → vote → see results), written not for
the API itself but as a vehicle for a genuine **multi-container Docker
Compose** setup: an Express app and a PostgreSQL database in separate
containers, with correct startup ordering via a `healthcheck` +
`depends_on: condition: service_healthy`.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker%20Compose-2496ED?style=flat-square&logo=docker&logoColor=white)
![CI](https://github.com/DevTuwkan4ik/polls-compose-app/actions/workflows/ci.yml/badge.svg)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

## ✨ Features

- `POST /polls` — create a poll (a question plus at least two options)
- `GET /polls/:id` — the poll with all options and their current vote
  counts
- `POST /polls/:id/vote` — vote; the counter is incremented atomically
  right in SQL (`votes = votes + 1 ... RETURNING`), with no
  read-then-write race
- `GET /health` — used by the container's `healthcheck` and by CI

## 🚀 Running it

```bash
git clone https://github.com/DevTuwkan4ik/polls-compose-app.git
cd polls-compose-app
docker compose up --build
# API at http://localhost:3000
```

## 🧪 How this is verified

Local unit tests (`npm test`, 9 tests on `node --test`) cover only the
pure input-validation logic — no database involved.

The real multi-container integration is verified **for real** in CI
(`.github/workflows/ci.yml`, the `compose-e2e` job), since GitHub
Actions runners ship with Docker and Compose already working, even in
environments where Docker Desktop is locally unavailable or unreliable:

1. `docker compose up -d --build` — a real image build and both
   containers actually starting
2. Waits for `/health` to report ready
3. A real HTTP round trip: create a poll → vote → confirm the count
   genuinely went up by 1 — over the network, not in-process
4. Checks `404`/`400` on a nonexistent poll and a malformed vote
5. **`docker compose restart app`**, then re-checks the same poll —
   confirming the data survived the app container restarting, i.e. it
   genuinely lives in Postgres's own volume, not in process memory
6. `docker compose down -v` at the end (and logs on failure)

## 🧱 Structure

```
polls-compose-app/
├── src/
│   ├── validation.js   # pure logic, tested locally
│   ├── db.js             # pool, schema, DB-readiness wait
│   ├── app.js              # Express routes
│   └── server.js           # entry point
├── test/
│   └── validation.test.js
├── Dockerfile
├── docker-compose.yml
└── .github/workflows/ci.yml
```

## 📝 License

[MIT](LICENSE)
