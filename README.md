# Booking API

API для бронирования мест на мероприятия, написанный на Node.js с использованием Express и PostgreSQL.

## Особенности

- ✅ Проверка дублирования бронирований (один пользователь не может дважды забронировать одно событие)
- ✅ Контроль доступных мест
- ✅ Транзакционная безопасность
- ✅ Валидация входных данных
- ✅ Обработка ошибок
- ✅ CORS поддержка
- ✅ Безопасность с Helmet.js

## Установка и запуск

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка базы данных

1. Создайте PostgreSQL базу данных
2. Скопируйте `.env.example` в `.env` и настройте параметры подключения:

```bash
cp .env.example .env
```

3. Выполните SQL схему для создания таблиц:

```bash
psql -U your_user -d booking_db -f database/schema.sql
```

### 3. Запуск сервера

```bash
# Production
npm start

# Development с auto-reload
npm run dev
```

Сервер будет доступен по адресу: `http://localhost:3000`

## Endpoints

### События

- `GET /api/events` - Получить все события с информацией о доступных местах
- `GET /api/events/:id` - Получить событие по ID

### Бронирования

- `POST /api/bookings/reserve` - Забронировать место на событие
- `GET /api/bookings/user/:userId` - Получить все бронирования пользователя
- `DELETE /api/bookings/cancel` - Отменить бронирование

## Использование API

### Бронирование места

```bash
curl -X POST http://localhost:3000/api/bookings/reserve \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": 1,
    "user_id": "user123"
  }'
```

**Успешный ответ:**

```json
{
  "success": true,
  "message": "Место успешно забронировано",
  "booking": {
    "id": 1,
    "event_id": 1,
    "user_id": "user123",
    "created_at": "2024-01-01T12:00:00.000Z"
  },
  "event": {
    "id": 1,
    "name": "JavaScript Conference 2024",
    "total_seats": 100,
    "booked_seats": 1,
    "available_seats": 99
  }
}
```

**Ошибки:**

- `400` - Неверные входные данные
- `404` - Событие не найдено
- `409` - Пользователь уже забронировал место / Нет доступных мест
- `500` - Внутренняя ошибка сервера

### Получение всех событий

```bash
curl http://localhost:3000/api/events
```

### Получение бронирований пользователя

```bash
curl http://localhost:3000/api/bookings/user/user123
```

### Отмена бронирования

```bash
curl -X DELETE http://localhost:3000/api/bookings/cancel \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": 1,
    "user_id": "user123"
  }'
```

## Структура базы данных

### Таблица `events`

- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR) - Название события
- `total_seats` (INT) - Общее количество мест
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Таблица `bookings`

- `id` (SERIAL PRIMARY KEY)
- `event_id` (INT) - Ссылка на событие
- `user_id` (VARCHAR) - ID пользователя
- `created_at` (TIMESTAMP)
- **UNIQUE(event_id, user_id)** - Предотвращает дублирование бронирований

## Технологии

- **Node.js** - Runtime
- **Express.js** - Web framework
- **PostgreSQL** - База данных
- **pg** - PostgreSQL клиент
- **Helmet.js** - Безопасность
- **CORS** - Cross-Origin Resource Sharing
- **dotenv** - Переменные окружения
