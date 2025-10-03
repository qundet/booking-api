const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

// Импорт роутов
const bookingRoutes = require("./routes/bookings");
const eventRoutes = require("./routes/events");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());

// Парсинг JSON
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Логирование запросов
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Подключение роутов
app.use("/api/bookings", bookingRoutes);
app.use("/api/events", eventRoutes);

// Базовый роут для проверки работы API
app.get("/", (req, res) => {
  res.json({
    message: "Booking API Server",
    version: "1.0.0",
    endpoints: {
      events: {
        "GET /api/events": "Получить все события",
        "GET /api/events/:id": "Получить событие по ID",
      },
      bookings: {
        "POST /api/bookings/reserve": "Забронировать место на событие",
        "GET /api/bookings/user/:userId": "Получить бронирования пользователя",
        "DELETE /api/bookings/cancel": "Отменить бронирование",
      },
    },
  });
});

// Обработка несуществующих роутов
app.use("*", (req, res) => {
  res.status(404).json({
    error: "Endpoint не найден",
    path: req.originalUrl,
    method: req.method,
  });
});

// Обработчик ошибок
app.use((error, req, res, next) => {
  console.error("Global error handler:", error);

  res.status(error.status || 500).json({
    error: error.message || "Внутренняя ошибка сервера",
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Booking API Server запущен на порту ${PORT}`);
  console.log(`📍 Адрес: http://localhost:${PORT}`);
  console.log(`🌍 Окружение: ${process.env.NODE_ENV || "development"}`);

  if (process.env.NODE_ENV === "development") {
    console.log("\n📋 Доступные endpoints:");
    console.log("  GET  /api/events              - Получить все события");
    console.log("  GET  /api/events/:id          - Получить событие по ID");
    console.log("  POST /api/bookings/reserve    - Забронировать место");
    console.log("  GET  /api/bookings/user/:id   - Бронирования пользователя");
    console.log("  DELETE /api/bookings/cancel   - Отменить бронирование");
  }
});

// shutdown
process.on("SIGTERM", () => {
  console.log("Получен SIGTERM. Останавливаю сервер...");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("Получен SIGINT. Останавливаю сервер...");
  process.exit(0);
});

module.exports = app;
