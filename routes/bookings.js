const express = require("express");
const Booking = require("../models/Booking");
const Event = require("../models/Event");

const router = express.Router();

// POST /api/bookings/reserve - Забронировать место на событие
router.post("/reserve", async (req, res) => {
  try {
    const { event_id, user_id } = req.body;

    // Валидация входных данных
    if (!event_id || !user_id) {
      return res.status(400).json({
        error: "Обязательные поля: event_id и user_id",
      });
    }

    // Проверяем, что event_id является числом
    const eventId = parseInt(event_id);
    if (isNaN(eventId)) {
      return res.status(400).json({
        error: "event_id должен быть числом",
      });
    }

    // Проверяем, что user_id не пустой
    if (typeof user_id !== "string" || user_id.trim().length === 0) {
      return res.status(400).json({
        error: "user_id должен быть непустой строкой",
      });
    }

    // Проверяем, существует ли событие
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        error: "Событие не найдено",
      });
    }

    // Создаем бронирование
    const booking = await Booking.create(eventId, user_id.trim());

    // Получаем информацию о доступных местах после бронирования
    const availability = await Event.getAvailableSeats(eventId);

    res.status(201).json({
      success: true,
      message: "Место успешно забронировано",
      booking: {
        id: booking.id,
        event_id: booking.event_id,
        user_id: booking.user_id,
        created_at: booking.created_at,
      },
      event: {
        id: event.id,
        name: event.name,
        total_seats: availability.total_seats,
        booked_seats: availability.total_seats - availability.available_seats,
        available_seats: availability.available_seats,
      },
    });
  } catch (error) {
    console.error("Booking reservation error:", error);

    // Обработка специфических ошибок
    if (error.message.includes("уже забронировал")) {
      return res.status(409).json({
        error: error.message,
      });
    }

    if (
      error.message.includes("Все места") ||
      error.message.includes("забронированы")
    ) {
      return res.status(409).json({
        error: error.message,
      });
    }

    if (error.message.includes("не найдено")) {
      return res.status(404).json({
        error: error.message,
      });
    }

    // Общая ошибка сервера
    res.status(500).json({
      error: "Внутренняя ошибка сервера",
    });
  }
});

// GET /api/bookings/user/:userId - Получить все бронирования пользователя
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId || userId.trim().length === 0) {
      return res.status(400).json({
        error: "user_id обязателен",
      });
    }

    const bookings = await Booking.findByUserId(userId.trim());

    res.json({
      success: true,
      bookings: bookings,
    });
  } catch (error) {
    console.error("Get user bookings error:", error);
    res.status(500).json({
      error: "Внутренняя ошибка сервера",
    });
  }
});

// DELETE /api/bookings/cancel - Отменить бронирование
router.delete("/cancel", async (req, res) => {
  try {
    const { event_id, user_id } = req.body;

    if (!event_id || !user_id) {
      return res.status(400).json({
        error: "Обязательные поля: event_id и user_id",
      });
    }

    const eventId = parseInt(event_id);
    if (isNaN(eventId)) {
      return res.status(400).json({
        error: "event_id должен быть числом",
      });
    }

    const cancelledBooking = await Booking.cancel(eventId, user_id.trim());

    res.json({
      success: true,
      message: "Бронирование успешно отменено",
      cancelled_booking: cancelledBooking,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    if (error.message.includes("не найдено")) {
      return res.status(404).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Внутренняя ошибка сервера",
    });
  }
});

module.exports = router;
