import { pool } from "../../config/db";
import type { TErrorSource } from "../../types/app_error.types";
import AppError from "../../utils/app_error";
import type {
  ICreateEvent,
  ISearchEvent,
  IUpdateEvent,
} from "./event.interface";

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
  if (isNaN(Date.parse(data.date))) errors.push({ field: "date", message: "date must be a valid date" });

  if (!data.location)
    errors.push({ field: "location", message: "location is required" });
  
  if (data.price === undefined || data.price === null)
    errors.push({ field: "price", message: "price is required" });
  if (data.price < 0)
    errors.push({ field: "price", message: "price must be 0 or greater" });
  
  if (data.total_seats === undefined || data.total_seats === null)
    errors.push({ field: "total_seats", message: "total_seats is required" });
  if (data.total_seats <= 0)
    errors.push({ field: "total_seats", message: "total_seats must be greater than 0" });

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

const update_an_event = async (
  event_id: number,
  organizer_id: number,
  update_data: IUpdateEvent,
) => {
  const allowed_update_fields = [
    "title", "description", "category", "date", "location", "total_seats", "price",
  ];

  const is_correct_fields = Object.keys(update_data).every(
    (key) => allowed_update_fields.includes(key),
  )

  if(!is_correct_fields) {
    throw new AppError(400, "invalid data", [
      { field: "data", message: "Data is invalid" },
    ]);
  }

  if (update_data.total_seats) {
    if(update_data.total_seats <= 0){
      throw new AppError(400, "invalid data", [
        { field: "data", message: "total_seats must be greater than 0" },
      ]);
    }
  }


  const get_existing_event = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [event_id],
  );

  if (get_existing_event.rows.length === 0) {
    throw new AppError(404, "event not found", [
      { field: "id", message: "Event not found" },
    ]);
  }
  const event_result_data = get_existing_event.rows[0];

  if (event_result_data.organizer_id != organizer_id) {
    throw new AppError(403, "Forbidden", [
      { field: "organizer_id", message: "You are not the owner of this event" },
    ]);
  }

  // if total_seats is updated
  // 1. count sold tickets from bookings table (sum of tickets_booked that have status = confirmed)
  let sold_tickets;
  let new_available_seats;
  if (update_data.total_seats) {
    const sold_tickets_result = await pool.query(
      `SELECT sum(tickets_booked) FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [event_id],
    );
    sold_tickets =
      sold_tickets_result.rows[0].sum != null
        ? sold_tickets_result.rows[0].sum
        : 0;

    // 2. set available_seats = new_total_seats - sold tickets
    new_available_seats = update_data.total_seats - sold_tickets;

    // 3. reject if new_total_seats < sold tickets meaning available_seats < 0 with 400
    if (new_available_seats < 0) {
      throw new AppError(400, "validation failure", [
        {
          field: "total_seats",
          message: "total_seats cannot be less than sold tickets",
        },
      ]);
    }
  }

  // if total_seats is not updating, available_seats will not change
  // const update_time = new Date().toISOString();
  const update_event_result = await pool.query(
    `UPDATE events
          SET title=COALESCE($1, title), description=COALESCE($2, description), category=COALESCE($3, category), date=COALESCE($4, date), location=COALESCE($5, location), total_seats=COALESCE($6, total_seats), available_seats=COALESCE($7, available_seats), price=COALESCE($8, price), updated_at = NOW()
          WHERE id = $9 RETURNING *;`,
    [
      update_data.title,
      update_data.description,
      update_data.category,
      update_data.date,
      update_data.location,
      update_data.total_seats,
      new_available_seats,
      update_data.price,
      event_id,
    ],
  );

  return update_event_result.rows[0];
};

const delete_an_event = async (event_id: number, organizer_id: number) => {
  const get_existing_event = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [event_id],
  );

  if (get_existing_event.rows.length === 0) {
    throw new AppError(404, "event not found", [
      { field: "id", message: "Event not found" },
    ]);
  }

  if (get_existing_event.rows[0].organizer_id != organizer_id) {
    throw new AppError(403, "Forbidden", [
      { field: "organizer_id", message: "You are not the owner of this event" },
    ]);
  }

  // check if the event has any bookings with status confirmed
  const has_confirmed_bookings = await pool.query(
    `SELECT * FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
    [event_id],
  );

  if (has_confirmed_bookings.rows.length > 0) {
    throw new AppError(400, "event has confirmed bookings", [
      { field: "id", message: "Event has confirmed bookings" },
    ]);
  }

  const event_delete_result = await pool.query(
    `DELETE FROM events WHERE id = $1 AND organizer_id = $2 RETURNING *`,
    [event_id, organizer_id],
  )

  return null
};

export const event_service = {
  create_event,
  get_all_events,
  get_single_events,
  update_an_event,
  delete_an_event,
};
