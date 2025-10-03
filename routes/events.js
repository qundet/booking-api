const express = require("express");
const Event = require("../models/Event");

const router = express.Router();

// GET /api/events - Получить все события
router.get("/", async (req, res) => {
  try {
    const events = await Event.findAll();

    // Для каждого события получаем информацию о доступных местах
    const eventsWithAvailability = await Promise.all(
      events.map(async (event) => {
        const availability = await Event.getAvailableSeats(event.id);
        return {
          ...event,
          booked_seats: availability.total_seats - availability.available_seats,
          available_seats: availability.available_seats,
        };
      })
    );

    res.json({
      success: true,
      events: eventsWithAvailability,
    });
  } catch (error) {
    console.error("Get events error:", error);
    res.status(500).json({
      error: "Внутренняя ошибка сервера",
    });
  }
});

// GET /api/events/:id - Получить событие по ID
router.get("/:id", async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);

    if (isNaN(eventId)) {
      return res.status(400).json({
        error: "ID события должен быть числом",
      });
    }

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        error: "Событие не найдено",
      });
    }

    const availability = await Event.getAvailableSeats(eventId);

    res.json({
      success: true,
      event: {
        ...event,
        booked_seats: availability.total_seats - availability.available_seats,
        available_seats: availability.available_seats,
      },
    });
  } catch (error) {
    console.error("Get event error:", error);
    res.status(500).json({
      error: "Внутренняя ошибка сервера",
    });
  }
});

module.exports = router;
