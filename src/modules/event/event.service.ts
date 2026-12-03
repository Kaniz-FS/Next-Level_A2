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
      events.*,
      json_build_object(
        'id', users.id,
        'name', users.name,
        'email', users.email
      ) AS organizer
    FROM events
    JOIN users ON events.organizer_id = users.id
    WHERE events.id = $1
    `,
    [id],
  );

  return result.rows[0] || null;
};

export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
};
