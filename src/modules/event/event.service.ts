import { pool } from "../../config/db";
import type { TErrorSource } from "../../types/app_error.types";
import AppError from "../../utils/app_error";
import type { ICreateEvent, ISearchEvent } from "./event.interface";

const create_event = async (organizer_id: number, data: ICreateEvent) => {
  const errors: TErrorSource[] = [];
  //   check if all required fields are present
  if (!data.title)
    errors.push({ field: "title", message: "title is required" });
  if (!data.description)
    errors.push({ field: "description", message: "description is required" });
  if (!data.category)
    errors.push({ field: "category", message: "category is required" });
  if (!data.date) errors.push({ field: "date", message: "date is required" });
  if (!data.location)
    errors.push({ field: "location", message: "location is required" });
  if (!data.price)
    errors.push({ field: "price", message: "price is required" });
  if (!data.total_seats)
    errors.push({ field: "total_seats", message: "total_seats is required" });

  if (errors.length > 0) throw new AppError(400, "validation failure", errors);
  const { title, description, category, date, location, total_seats, price } =
    data;

  const result = await pool.query(
    `INSERT INTO events  (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizer_id,
    ],
  );

  const result_data = result.rows[0];
  return result_data;
};

const get_all_events = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events 
        WHERE title ILIKE $1 OR description ILIKE $1 
        ORDER BY created_at DESC`,
      [`%${search}%`],
    );

    return result.rows;
  }

  const result = await pool.query(
    `SELECT * FROM events
    ORDER BY created_at DESC`,
  );
  return result.rows;
};

const get_single_events = async (event_id: number) => {
  const event_result = await pool.query(
    `SELECT * FROM events 
    WHERE events.id = $1`,
    [event_id],
  );

  if (event_result.rows.length === 0) {
    throw new AppError(404, "event not found", [
      { field: "id", message: "Event not found" },
    ]);
  }
  const event_result_data = event_result.rows[0];

  const organizer_result = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [event_result_data.organizer_id],
  );

  const organizer_result_data = organizer_result.rows[0];

  const result = {
    ...event_result_data,
    organizer: {
      id: organizer_result_data.id,
      name: organizer_result_data.name,
      email: organizer_result_data.email,
    },
  };

  return result;
};

export const event_service = {
  create_event,
  get_all_events,
  get_single_events,
};
