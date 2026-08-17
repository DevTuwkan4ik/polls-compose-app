<p align="right">🇷🇺 <b>Русский</b> · <a href="README_EN.md">🇬🇧 English</a></p>

# 🗳️ polls-compose-app

Простой API для опросов (создать опрос → проголосовать → посмотреть
результаты), написанный не ради самого API, а как повод честно
показать **настоящий multi-container Docker Compose**: приложение на
Express и база PostgreSQL в отдельных контейнерах, с корректным
порядком запуска через `healthcheck` + `depends_on: condition:
service_healthy`.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker%20Compose-2496ED?style=flat-square&logo=docker&logoColor=white)
![CI](https://github.com/DevTuwkan4ik/polls-compose-app/actions/workflows/ci.yml/badge.svg)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

## ✨ Возможности

- `POST /polls` — создать опрос (вопрос + минимум два варианта)
- `GET /polls/:id` — опрос со всеми вариантами и текущим числом голосов
- `POST /polls/:id/vote` — проголосовать; счётчик увеличивается
  атомарно прямо в SQL (`votes = votes + 1 ... RETURNING`), без гонки
  между чтением и записью
- `GET /health` — используется `healthcheck`'ом контейнера и CI

## 🚀 Запуск

```bash
git clone https://github.com/DevTuwkan4ik/polls-compose-app.git
cd polls-compose-app
docker compose up --build
# API на http://localhost:3000
```

## 🧪 Как это проверено

Локальные unit-тесты (`npm test`, 9 тестов на `node --test`) покрывают
только чистую валидацию входных данных — без обращения к базе.

Реальная многоконтейнерная интеграция проверяется **по-настоящему** в
CI (`.github/workflows/ci.yml`, джоба `compose-e2e`), поскольку
раннеры GitHub Actions уже включают Docker и Compose, даже там, где
Docker Desktop локально недоступен или ненадёжен:

1. `docker compose up -d --build` — реальная сборка образа и запуск
   обоих контейнеров
2. Ожидание `/health` до готовности
3. Настоящий HTTP-цикл: создать опрос → проголосовать → убедиться, что
   счётчик действительно увеличился на 1 — через сеть, а не в памяти
   процесса
4. Проверка `404`/`400` на несуществующем опросе и некорректном голосе
5. **`docker compose restart app`** и повторная проверка того же
   опроса — подтверждает, что данные пережили перезапуск
   контейнера приложения, то есть реально лежат в отдельном томе
   Postgres, а не в памяти процесса
6. `docker compose down -v` в конце (и логи при падении)

## 🧱 Структура

```
polls-compose-app/
├── src/
│   ├── validation.js   # чистая логика, тестируется локально
│   ├── db.js             # pool, схема, ожидание готовности БД
│   ├── app.js              # Express-роуты
│   └── server.js           # точка входа
├── test/
│   └── validation.test.js
├── Dockerfile
├── docker-compose.yml
└── .github/workflows/ci.yml
```

## 📝 Лицензия

[MIT](LICENSE)
