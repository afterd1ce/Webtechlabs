# ЛР06 — Базы данных и авторизация (SQLite + Prisma ORM + JWT)

REST API «Доска идей» с реальной БД SQLite (Prisma), регистрацией/входом по JWT,
хэшированием паролей bcryptjs и изоляцией данных (пользователь видит только свои идеи).

## Запуск
```bash
npm install
npx prisma migrate dev --name init
npm run dev   # http://localhost:3000
```

## Эндпоинты
| Метод | Путь | Назначение | Коды |
|---|---|---|---|
| POST | /api/auth/signup | Регистрация | 201, 400, 422 |
| POST | /api/auth/login | Вход, выдача JWT | 200, 401, 422 |
| GET | /api/ideas | Идеи текущего пользователя | 200, 401 |
| GET | /api/ideas/:id | Идея по id | 200, 401, 404 |
| POST | /api/ideas | Создание идеи | 201, 401, 422 |
| PATCH | /api/ideas/:id | Обновление идеи | 200, 401, 404, 422 |
| DELETE | /api/ideas/:id | Удаление идеи | 204, 401, 404 |

Все маршруты /api/ideas требуют заголовок `Authorization: Bearer <token>`.
