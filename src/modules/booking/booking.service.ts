import { pool } from "../../db/index.js";

// book tickets
const bookingTickets = async (
  event_id: number,
  attendee_id: number,
  tickets_booked: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find event and lock the row
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [event_id],
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return "EVENT_NOT_FOUND";
    }

    const event = eventResult.rows[0];

    // Check event ownership
    if (Number(event.organizer_id) === attendee_id) {
      await client.query("ROLLBACK");
      return "OWN_EVENT";
    }

    // Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      await client.query("ROLLBACK");
      return "EVENT_PASSED";
    }

    // Check available seats
    if (event.available_seats < tickets_booked) {
      await client.query("ROLLBACK");
      return "INSUFFICIENT_SEATS";
    }

    // Calculate total price
    const total_price = Number(event.price) * tickets_booked;

    // Decrease available seats
    await client.query(
      `
      UPDATE events
      SET available_seats = available_seats - $1,
          updated_at = NOW()
      WHERE id = $2
      `,
      [tickets_booked, event_id],
    );

    // Insert booking
    const bookingResult = await client.query(
      `
      INSERT INTO bookings
        (event_id, attendee_id, tickets_booked, total_price, status)
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING *
      `,
      [event_id, attendee_id, tickets_booked, total_price],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// getUserBookings
const getUserBookings = async (attendee_id: number) => {
  const result = await pool.query(
    `
    SELECT
      bookings.id,
      json_build_object(
        'id', events.id,
        'title', events.title,
        'date', to_char(
         events.date,
        'YYYY-MM-DD"T"HH24:MI:SS.MS'
        ) || 'Z',
        'location', events.location
      ) AS event,
      bookings.tickets_booked,
      bookings.total_price,
      bookings.status,
      bookings.created_at
    FROM bookings
    JOIN events ON bookings.event_id = events.id
    WHERE bookings.attendee_id = $1
    ORDER BY bookings.created_at DESC
    `,
    [attendee_id],
  );

  return result.rows;
};

// cancelBooking
const cancelBooking = async (id: number, attendee_id: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find booking and lock booking + event rows
    const bookingResult = await client.query(
      `
      SELECT *
      FROM bookings
      WHERE id = $1
      FOR UPDATE
      `,
      [id],
    );

    if (bookingResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return "BOOKING_NOT_FOUND";
    }

    const booking = bookingResult.rows[0];

    // Check booking ownership
    if (Number(booking.attendee_id) !== attendee_id) {
      await client.query("ROLLBACK");
      return "NOT_OWNER";
    }

    // Check booking status
    if (booking.status === "cancelled") {
      await client.query("ROLLBACK");
      return "ALREADY_CANCELLED";
    }
    const eventResult = await client.query(
      `
        SELECT date
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [booking.event_id],
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return "EVENT_NOT_FOUND";
    }
    const eventDate = eventResult.rows[0].date;

    // Check event date
    if (new Date(eventDate).getTime() <= Date.now()) {
      await client.query("ROLLBACK");
      return "EVENT_PASSED";
    }
    // Update booking status
    const result = await client.query(
      `
      UPDATE bookings
      SET status = 'cancelled',
      updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [id],
    );

    // Add tickets back to available seats
    await client.query(
      `
      UPDATE events
      SET available_seats = available_seats + $1,
          updated_at = NOW()
      WHERE id = $2
      `,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  bookingTickets,
  getUserBookings,
  cancelBooking,
};
