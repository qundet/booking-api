const pool = require("../config/database");

class Event {
  // Получить событие по ID
  static async findById(id) {
    try {
      const result = await pool.query("SELECT * FROM events WHERE id = $1", [
        id,
      ]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  // Получить все события
  static async findAll() {
    try {
      const result = await pool.query(
        "SELECT * FROM events ORDER BY created_at DESC"
      );
      return result.rows;
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  // Получить количество свободных мест для события
  static async getAvailableSeats(eventId) {
    try {
      const result = await pool.query(
        `
        SELECT 
          e.total_seats,
          COALESCE(COUNT(b.id), 0) as booked_seats,
          (e.total_seats - COALESCE(COUNT(b.id), 0)) as available_seats
        FROM events e
        LEFT JOIN bookings b ON e.id = b.event_id
        WHERE e.id = $1
        GROUP BY e.id, e.total_seats
      `,
        [eventId]
      );

      return result.rows[0];
    } catch (error) {
      throw new Error(`Database error: ${error.message}`);
    }
  }
}

module.exports = Event;
