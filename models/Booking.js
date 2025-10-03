const pool = require("../config/database");

class Booking {
  // Создать новое бронирование
  static async create(eventId, userId) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Проверка повторного бронирования
      const existingBooking = await client.query(
        "SELECT id FROM bookings WHERE event_id = $1 AND user_id = $2",
        [eventId, userId]
      );

      if (existingBooking.rows.length > 0) {
        throw new Error("Пользователь уже забронировал место на это событие");
      }

      // Проверяем доступность мест
      const availabilityResult = await client.query(
        `
        SELECT 
          e.total_seats,
          COALESCE(COUNT(b.id), 0) as booked_seats
        FROM events e
        LEFT JOIN bookings b ON e.id = b.event_id
        WHERE e.id = $1
        GROUP BY e.id, e.total_seats
      `,
        [eventId]
      );

      if (availabilityResult.rows.length === 0) {
        throw new Error("Событие не найдено");
      }

      const { total_seats, booked_seats } = availabilityResult.rows[0];

      if (parseInt(booked_seats) >= total_seats) {
        throw new Error("Все места на это событие уже забронированы");
      }

      // Создаем бронирование
      const result = await client.query(
        "INSERT INTO bookings (event_id, user_id) VALUES ($1, $2) RETURNING *",
        [eventId, userId]
      );

      await client.query("COMMIT");
      return result.rows[0];
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  // Получить все бронирования пользователя
  static async findByUserId(userId) {
    try {
      const result = await pool.query(
        `
        SELECT 
          b.*,
          e.name as event_name,
          e.total_seats
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        WHERE b.user_id = $1
        ORDER BY b.created_at DESC
      `,
        [userId]
      );

      return result.rows;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  // Получить все бронирования для события
  static async findByEventId(eventId) {
    try {
      const result = await pool.query(
        "SELECT * FROM bookings WHERE event_id = $1 ORDER BY created_at",
        [eventId]
      );

      return result.rows;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  // Отменить бронирование
  static async cancel(eventId, userId) {
    try {
      const result = await pool.query(
        "DELETE FROM bookings WHERE event_id = $1 AND user_id = $2 RETURNING *",
        [eventId, userId]
      );

      if (result.rows.length === 0) {
        throw new Error("Бронирование не найдено");
      }

      return result.rows[0];
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }
}

module.exports = Booking;
