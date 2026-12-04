import { pool } from "../../db/index.js";

// create event
const createEvent = async (
  title: string,
  description: string,
  category: string,
  date: string,
  location: string,
  total_seats: number,
  price: number,
  organizer_id: number,
) => {
  const result = await pool.query(
    `
    INSERT INTO events(
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};

//getAllEvents
const getAllEvents = async (search: string) => {
  let sql = `
    SELECT * FROM events
    ORDER BY created_at DESC
  `;

  let params: any[] = [];

  if (search) {
    sql = `
      SELECT * FROM events
      WHERE title ILIKE $1 OR description ILIKE $1
      ORDER BY created_at DESC
    `;

    params = [`%${search}%`];
  }

  const result = await pool.query(sql, params);

  return result.rows;
};
// getSingleEvent
const getSingleEvent = async (id: number) => {
  const result = await pool.query(
    `
    SELECT
      events.id,
      events.title,
      events.description,
      events.category,
      events.date,
      events.location,
      events.total_seats,
      events.available_seats,
      events.price,
      events.organizer_id,
      json_build_object(
        'id', users.id,
        'name', users.name,
        'email', users.email
      ) AS organizer,
      events.created_at,
      events.updated_at
    FROM events
    JOIN users ON events.organizer_id = users.id
    WHERE events.id = $1
    `,
    [id],
  );

  return result.rows[0] || null;
};

// updateEvent

type EventUpdatePayload = {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
};

const updateEvent = async (id: number, payload: EventUpdatePayload) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT id, total_seats, available_seats
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id],
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const updatePayload: Record<string, unknown> = {
      ...payload,
    };

    if (payload.total_seats !== undefined) {
      const soldResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold_tickets
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id],
      );

      const soldTickets = Number(soldResult.rows[0].sold_tickets);
      const newAvailableSeats = payload.total_seats - soldTickets;

      if (newAvailableSeats < 0) {
        await client.query("ROLLBACK");
        return "SOLD_TICKETS_EXCEED";
      }

      updatePayload.available_seats = newAvailableSeats;
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
      "available_seats",
    ];

    const fields = Object.keys(updatePayload).filter((field) =>
      allowedFields.includes(field),
    );

    const values = fields.map((field) => updatePayload[field]);

    const setClauses = fields.map((field, index) => `${field} = $${index + 1}`);

    setClauses.push("updated_at = NOW()");

    values.push(id);

    const query = `
      UPDATE events
      SET ${setClauses.join(", ")}
      WHERE id = $${values.length}
      RETURNING *
    `;

    const result = await client.query(query, values);

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
// deleteEvent
const deleteEvent = async (id: number) => {
  const user = await pool.connect();

  try {
    await user.query("BEGIN");

    const eventResult = await user.query(
      `SELECT id
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id],
    );

    if (eventResult.rows.length === 0) {
      await user.query("ROLLBACK");
      return null;
    }

    const bookingResult = await user.query(
      `SELECT EXISTS (
         SELECT 1
         FROM bookings
         WHERE event_id = $1
         AND status = 'confirmed'
       ) AS has_confirmed_bookings`,
      [id],
    );

    if (bookingResult.rows[0].has_confirmed_bookings) {
      await user.query("ROLLBACK");
      return "CONFIRMED_BOOKING_EXIST";
    }

    await user.query(`DELETE FROM events WHERE id = $1`, [id]);

    await user.query("COMMIT");

    return true;
  } catch (error) {
    await user.query("ROLLBACK");
    throw error;
  } finally {
    user.release();
  }
};
export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
