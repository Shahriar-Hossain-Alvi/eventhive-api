
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/config/env.ts
import path from "path";
import dotenv from "dotenv";
var env_path = path.join(process.cwd(), ".env");
dotenv.config({ path: env_path });
var config = {
  port: process.env.PORT ? process.env.PORT : "3000",
  db_url: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET,
  jwt_expires_in: process.env.JWT_EXPIRES_IN
};
var env_default = config;

// src/config/db.ts
import { Pool } from "pg";
var pool = new Pool({
  connectionString: env_default.db_url
});
var connectDB = async () => {
  try {
    await pool.query(
      `CREATE TABLE IF NOT EXISTS users (
         id SERIAL PRIMARY KEY,
         name VARCHAR(255) NOT NULL,
         email VARCHAR(255) UNIQUE NOT NULL,
         password VARCHAR(255) NOT NULL,
         role VARCHAR(255) NOT NULL DEFAULT 'attendee' CHECK(role IN ('attendee', 'organizer')),
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        )`
    );
    await pool.query(
      `CREATE TABLE IF NOT EXISTS events (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT NOT NULL,
            category VARCHAR(255) NOT NULL,
            date TIMESTAMP NOT NULL,
            location VARCHAR(255) NOT NULL,
            total_seats INTEGER NOT NULL CHECK (total_seats > 0),
            available_seats INTEGER NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats),
            price DECIMAL(10, 2) NOT NULL CHECK(price >= 0),
            organizer_id INTEGER NOT NULL REFERENCES users(id),
            created_at TIMESTAMP NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        )`
    );
    await pool.query(
      `CREATE TABLE IF NOT EXISTS bookings (
            id SERIAL PRIMARY KEY,
            event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
            attendee_id INTEGER NOT NULL REFERENCES users(id),
            tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
            total_price DECIMAL(10, 2) NOT NULL,
            status VARCHAR(255) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
            created_at TIMESTAMP NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        )`
    );
    console.log("DB Connected");
  } catch (error) {
    console.error(error);
  }
};
var db_default = connectDB;

// src/app.ts
import express from "express";
import cors from "cors";

// src/modules/auth/auth.route.ts
import { Router } from "express";

// src/utils/app_error.ts
var AppError = class extends Error {
  status_code;
  errors;
  constructor(status_code, message, errors) {
    super(message);
    this.status_code = status_code;
    this.errors = errors;
  }
};
var app_error_default = AppError;

// src/modules/auth/auth.service.ts
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
var create_user = async (data) => {
  const errors = [];
  if (!data.name) errors.push({ field: "name", message: "Name is required" });
  if (!data.email)
    errors.push({ field: "email", message: "Email is required" });
  if (!data.password)
    errors.push({ field: "password", message: "Password is required" });
  if (errors.length > 0) throw new app_error_default(400, "validation failure", errors);
  const existing_user = await pool.query(
    `
        SELECT * FROM users WHERE email = $1
        `,
    [data.email]
  );
  if (existing_user.rows.length > 0) {
    throw new app_error_default(409, "email already registered", [
      { field: "email", message: "User already exists" }
    ]);
  }
  const hashed_password = await bcrypt.hash(data.password, 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, COALESCE($4, 'attendee')) 
      RETURNING *`,
    [data.name, data.email, hashed_password, data.role]
  );
  delete result.rows[0].password;
  console.log(result.rows[0]);
  return result.rows[0];
};
var login_user = async (data) => {
  const errors = [];
  if (!data.email)
    errors.push({ field: "email", message: "Email is required" });
  if (!data.password)
    errors.push({ field: "password", message: "Password is required" });
  if (errors.length > 0) throw new app_error_default(400, "validation failure", errors);
  const existing_user = await pool.query(
    `
        SELECT * FROM users WHERE email = $1
        `,
    [data.email]
  );
  if (existing_user.rows.length === 0) {
    throw new app_error_default(401, "invalid email or password", [
      { field: "email", message: "Invalid Credentials" }
    ]);
  }
  const match_password = await bcrypt.compare(
    data.password,
    existing_user.rows[0].password
  );
  if (!match_password) {
    throw new app_error_default(401, "invalid email or password", [
      { field: "password", message: "Invalid Credentials" }
    ]);
  }
  const jwt_payload = {
    id: existing_user.rows[0].id,
    role: existing_user.rows[0].role
  };
  const access_token = jwt.sign(
    jwt_payload,
    env_default.jwt_secret,
    { expiresIn: env_default.jwt_expires_in }
  );
  const user_data = {
    id: existing_user.rows[0].id,
    name: existing_user.rows[0].name,
    email: existing_user.rows[0].email,
    role: existing_user.rows[0].role
  };
  const return_data = {
    token: access_token,
    user: user_data
  };
  return return_data;
};
var auth_service = {
  create_user,
  login_user
};

// src/utils/response_structure.ts
var send_response = (res, response_structure) => {
  res.status(response_structure.status_code).json({
    success: response_structure.success,
    message: response_structure.message,
    data: response_structure.data,
    errors: response_structure.errors
  });
};
var response_structure_default = send_response;

// src/modules/auth/auth.controller.ts
var signup_user = async (req, res, next) => {
  try {
    const result = await auth_service.create_user(req.body);
    response_structure_default(res, {
      message: "User registered successfully",
      status_code: 201,
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var login_user2 = async (req, res, next) => {
  try {
    const result = await auth_service.login_user(req.body);
    response_structure_default(res, {
      message: "Login successful",
      status_code: 200,
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var auth_controller = {
  signup_user,
  login_user: login_user2
};

// src/modules/auth/auth.route.ts
var router = Router();
router.post("/signup", auth_controller.signup_user);
router.post("/login", auth_controller.login_user);
var auth_router = router;

// src/middleware/error.middleware.ts
var global_error_handler = (err, req, res, next) => {
  console.error(err.stack);
  const status_code = err.status_code || 500;
  const error_message = err.message || "Internal Server Error";
  const errors = err.errors || [];
  response_structure_default(res, {
    status_code,
    success: false,
    message: error_message,
    errors
  });
};
var error_middleware_default = global_error_handler;

// src/modules/event/event.route.ts
import { Router as Router2 } from "express";

// src/modules/event/event.service.ts
var create_event = async (organizer_id, data) => {
  const errors = [];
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
  if (data.price === void 0 || data.price === null)
    errors.push({ field: "price", message: "price is required" });
  if (data.price < 0)
    errors.push({ field: "price", message: "price must be 0 or greater" });
  if (data.total_seats === void 0 || data.total_seats === null)
    errors.push({ field: "total_seats", message: "total_seats is required" });
  if (data.total_seats <= 0)
    errors.push({ field: "total_seats", message: "total_seats must be greater than 0" });
  if (errors.length > 0) throw new app_error_default(400, "validation failure", errors);
  const { title, description, category, date, location, total_seats, price } = data;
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
      organizer_id
    ]
  );
  const result_data = result.rows[0];
  return result_data;
};
var get_all_events = async (search) => {
  if (search) {
    const result2 = await pool.query(
      `SELECT * FROM events 
        WHERE title ILIKE $1 OR description ILIKE $1 
        ORDER BY created_at DESC`,
      [`%${search}%`]
    );
    return result2.rows;
  }
  const result = await pool.query(
    `SELECT * FROM events
    ORDER BY created_at DESC`
  );
  return result.rows;
};
var get_single_events = async (event_id) => {
  const event_result = await pool.query(
    `SELECT * FROM events 
    WHERE events.id = $1`,
    [event_id]
  );
  if (event_result.rows.length === 0) {
    throw new app_error_default(404, "event not found", [
      { field: "id", message: "Event not found" }
    ]);
  }
  const event_result_data = event_result.rows[0];
  const organizer_result = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [event_result_data.organizer_id]
  );
  const organizer_result_data = organizer_result.rows[0];
  const result = {
    ...event_result_data,
    organizer: {
      id: organizer_result_data.id,
      name: organizer_result_data.name,
      email: organizer_result_data.email
    }
  };
  return result;
};
var update_an_event = async (event_id, organizer_id, update_data) => {
  const allowed_update_fields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price"
  ];
  const is_correct_fields = Object.keys(update_data).every(
    (key) => allowed_update_fields.includes(key)
  );
  if (!is_correct_fields) {
    throw new app_error_default(400, "invalid data", [
      { field: "data", message: "Data is invalid" }
    ]);
  }
  const get_existing_event = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [event_id]
  );
  if (get_existing_event.rows.length === 0) {
    throw new app_error_default(404, "event not found", [
      { field: "id", message: "Event not found" }
    ]);
  }
  const event_result_data = get_existing_event.rows[0];
  if (event_result_data.organizer_id != organizer_id) {
    throw new app_error_default(403, "Forbidden", [
      { field: "organizer_id", message: "You are not the owner of this event" }
    ]);
  }
  let sold_tickets;
  let new_available_seats;
  if (update_data.total_seats) {
    const sold_tickets_result = await pool.query(
      `SELECT sum(tickets_booked) FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [event_id]
    );
    sold_tickets = sold_tickets_result.rows[0].sum != null ? sold_tickets_result.rows[0].sum : 0;
    new_available_seats = update_data.total_seats - sold_tickets;
    if (new_available_seats < 0) {
      throw new app_error_default(400, "validation failure", [
        {
          field: "total_seats",
          message: "total_seats cannot be less than sold tickets"
        }
      ]);
    }
  }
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
      event_id
    ]
  );
  return update_event_result.rows[0];
};
var delete_an_event = async (event_id, organizer_id) => {
  const get_existing_event = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [event_id]
  );
  if (get_existing_event.rows.length === 0) {
    throw new app_error_default(404, "event not found", [
      { field: "id", message: "Event not found" }
    ]);
  }
  if (get_existing_event.rows[0].organizer_id != organizer_id) {
    throw new app_error_default(403, "Forbidden", [
      { field: "organizer_id", message: "You are not the owner of this event" }
    ]);
  }
  const has_confirmed_bookings = await pool.query(
    `SELECT * FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
    [event_id]
  );
  if (has_confirmed_bookings.rows.length > 0) {
    throw new app_error_default(400, "event has confirmed bookings", [
      { field: "id", message: "Event has confirmed bookings" }
    ]);
  }
  const event_delete_result = await pool.query(
    `DELETE FROM events WHERE id = $1 AND organizer_id = $2 RETURNING *`,
    [event_id, organizer_id]
  );
  return null;
};
var event_service = {
  create_event,
  get_all_events,
  get_single_events,
  update_an_event,
  delete_an_event
};

// src/modules/event/event.controller.ts
var create_event2 = async (req, res, next) => {
  try {
    if (!req?.user) {
      throw new app_error_default(401, "unauthorized", [
        { field: "authorization", message: "Access token is required" }
      ]);
    }
    const result = await event_service.create_event(req?.user.id, req.body);
    response_structure_default(res, {
      message: "Event created successfully",
      status_code: 201,
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var get_all_events2 = async (req, res, next) => {
  try {
    const search = req?.query ? req?.query.search?.toString() : void 0;
    const result = await event_service.get_all_events(search);
    response_structure_default(res, {
      message: "Events retrieved successfully",
      status_code: 200,
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var get_single_events2 = async (req, res, next) => {
  try {
    const event_id = req.params.id;
    if (!event_id || Number.isNaN(Number(event_id))) {
      throw new app_error_default(400, "invalid event id", [
        { field: "id", message: "Event id is required" }
      ]);
    }
    const result = await event_service.get_single_events(Number(event_id));
    response_structure_default(res, {
      message: "Event retrieved successfully",
      status_code: 200,
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var update_an_event2 = async (req, res, next) => {
  try {
    const event_id = req.params.id;
    const organizer_id = req?.user?.id;
    const update_data = req?.body;
    if (!event_id || Number.isNaN(Number(event_id))) {
      throw new app_error_default(400, "invalid event id", [
        { field: "id", message: "Event id is required" }
      ]);
    }
    if (!organizer_id) {
      throw new app_error_default(401, "unauthorized", [
        { field: "authorization", message: "Access token is required" }
      ]);
    }
    if (Object.keys(update_data).length === 0) {
      throw new app_error_default(400, "invalid data", [
        { field: "data", message: "Data is required" }
      ]);
    }
    const result = await event_service.update_an_event(
      Number(event_id),
      organizer_id,
      update_data
    );
    response_structure_default(res, {
      status_code: 200,
      success: true,
      message: "Event updated successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var delete_an_event2 = async (req, res, next) => {
  try {
    const event_id = req.params.id;
    const organizer_id = req?.user?.id;
    if (!event_id || Number.isNaN(Number(event_id))) {
      throw new app_error_default(400, "invalid event id", [
        { field: "id", message: "Event id is required" }
      ]);
    }
    if (!organizer_id) {
      throw new app_error_default(401, "unauthorized", [
        { field: "authorization", message: "Access token is required" }
      ]);
    }
    const result = await event_service.delete_an_event(
      Number(event_id),
      organizer_id
    );
    response_structure_default(res, {
      status_code: 200,
      success: true,
      message: "Event deleted successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var event_controller = {
  create_event: create_event2,
  get_all_events: get_all_events2,
  get_single_events: get_single_events2,
  update_an_event: update_an_event2,
  delete_an_event: delete_an_event2
};

// src/middleware/auth.middleware.ts
import jwt2 from "jsonwebtoken";
var auth_middleware = (...allowed_roles) => {
  return async (req, res, next) => {
    try {
      const request_header = req.headers.authorization;
      if (!request_header) {
        throw new app_error_default(401, "missing/invalid token", [
          {
            field: "authorization",
            message: "Authorization header is required"
          }
        ]);
      }
      const token = request_header.startsWith("Bearer ") ? request_header?.slice(7).trim() : request_header.trim();
      if (!token) {
        throw new app_error_default(401, "missing/invalid token", [
          { field: "authorization", message: "Access token is required" }
        ]);
      }
      let decoded_token;
      try {
        decoded_token = jwt2.verify(token, env_default.jwt_secret);
      } catch (error) {
        throw new app_error_default(401, "missing/invalid token", [
          {
            field: "authorization",
            message: error?.message || "Invalid, expired or malformed token"
          }
        ]);
      }
      if (!decoded_token?.id || !decoded_token?.role) {
        throw new app_error_default(401, "missing/invalid token", [
          {
            field: "authorization",
            message: "Invalid token payload"
          }
        ]);
      }
      const result = await pool.query(`SELECT * FROM users WHERE id = $1 AND role = $2`, [
        decoded_token.id,
        decoded_token.role
      ]);
      if (result.rows.length === 0) {
        throw new app_error_default(401, "user not found", [
          { field: "authorization", message: "User not found" }
        ]);
      }
      const user = result.rows[0];
      if (user.role !== decoded_token.role) {
        throw new app_error_default(403, "access denied", [
          { field: "token", message: "Access denied" }
        ]);
      }
      if (allowed_roles.length > 0 && !allowed_roles.includes(user.role)) {
        throw new app_error_default(
          403,
          `callers role is not ${allowed_roles.join(" or ")}`,
          [{ field: "role", message: "Access denied" }]
        );
      }
      req.user = {
        id: decoded_token.id,
        role: decoded_token.role
      };
      next();
    } catch (error) {
      next(error);
    }
  };
};
var auth_middleware_default = auth_middleware;

// src/modules/event/event.route.ts
var router2 = Router2();
router2.post("/", auth_middleware_default("organizer"), event_controller.create_event);
router2.get("/", event_controller.get_all_events);
router2.get("/:id", event_controller.get_single_events);
router2.patch("/:id", auth_middleware_default("organizer"), event_controller.update_an_event);
router2.delete("/:id", auth_middleware_default("organizer"), event_controller.delete_an_event);
var event_router = router2;

// src/modules/booking/booking.route.ts
import { Router as Router3 } from "express";

// src/modules/booking/booking.service.ts
var book_event_ticket = async (user_id, data) => {
  if (!data.event_id || !data.tickets_booked) {
    throw new app_error_default(400, "invalid data", [
      {
        field: "data",
        message: "Both user_id and tickets_booked are required"
      }
    ]);
  }
  if (data.tickets_booked <= 0) {
    throw new app_error_default(400, "invalid data", [
      {
        field: "data",
        message: "tickets_booked must be greater than 0"
      }
    ]);
  }
  const { event_id, tickets_booked } = data;
  const get_event_result = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [event_id]
  );
  if (get_event_result.rows.length === 0) {
    throw new app_error_default(404, "event not found", [
      { field: "id", message: "Event not found" }
    ]);
  }
  const event_data = get_event_result.rows[0];
  if (event_data.organizer_id == user_id) {
    throw new app_error_default(403, "Forbidden", [
      {
        field: "organizer_id",
        message: "Organizer cannot book their own event"
      }
    ]);
  }
  const todays_date = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  const event_date = new Date(event_data.date).toISOString().split("T")[0];
  const is_date_passed = event_data.date ? event_date < todays_date : false;
  if (is_date_passed) {
    throw new app_error_default(400, "event date has passed", [
      { field: "date", message: "Event date has passed" }
    ]);
  }
  if (event_data.available_seats < tickets_booked) {
    throw new app_error_default(400, "Insufficient Seats", [
      { field: "tickets_booked", message: "Insufficient Seats" }
    ]);
  }
  const total_ticket_price = event_data.price * tickets_booked;
  const updated_available_seats = event_data.available_seats - tickets_booked;
  const booking_result = await pool.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
    [event_id, user_id, tickets_booked, total_ticket_price, "confirmed"]
  );
  await pool.query(
    `UPDATE events SET available_seats = $1, updated_at = now() WHERE id = $2`,
    [updated_available_seats, event_id]
  );
  return booking_result.rows[0];
};
var get_user_bookings = async (user_id) => {
  const booking_result = await pool.query(
    `SELECT * FROM bookings 
    WHERE attendee_id = $1 
    ORDER BY created_at DESC`,
    [user_id]
  );
  const booking_data = booking_result.rows;
  let bookings = [];
  if (booking_data.length > 0) {
    for (let i = 0; i < booking_data.length; i++) {
      const event_result = await pool.query(
        `SELECT * FROM events WHERE id = $1`,
        [booking_data[i].event_id]
      );
      const event_data = event_result.rows[0];
      const constructed_data = {
        id: booking_data[i].id,
        event: {
          id: event_data.id,
          title: event_data.title,
          date: event_data.date,
          location: event_data.location
        },
        tickets_booked: booking_data[i].tickets_booked,
        total_price: booking_data[i].total_price,
        status: booking_data[i].status,
        created_at: booking_data[i].created_at
      };
      bookings.push(constructed_data);
    }
  }
  return bookings;
};
var cancel_bookings = async (booking_id, user_id) => {
  const booking_result = await pool.query(
    `SELECT * FROM bookings 
        WHERE id = $1`,
    [booking_id]
  );
  if (booking_result.rows.length === 0) {
    throw new app_error_default(404, "Not Found", [
      { field: "id", message: "No bookings found" }
    ]);
  }
  const booking = booking_result.rows[0];
  if (booking.attendee_id != user_id) {
    throw new app_error_default(403, "Forbidden", [
      { field: "attendee_id", message: "booking belongs to another user" }
    ]);
  }
  if (booking.status == "cancelled") {
    throw new app_error_default(409, "Conflict", [
      { field: "status", message: "Booking has already been cancelled" }
    ]);
  }
  const event_result = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    booking.event_id
  ]);
  if (event_result.rows.length === 0) {
    throw new app_error_default(404, "Not Found", [
      { field: "id", message: "No events found" }
    ]);
  }
  const event = event_result.rows[0];
  const todays_date = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  const event_date = new Date(event.date).toISOString().split("T")[0];
  const is_date_passed = event.date ? event_date < todays_date : false;
  if (is_date_passed) {
    throw new app_error_default(
      400,
      "a booking cannot be cancelled after the event has started",
      [
        {
          field: "date",
          message: "a booking cannot be cancelled after the event has started"
        }
      ]
    );
  }
  const updated_booking_result = await pool.query(
    `UPDATE bookings SET status = 'cancelled', updated_at = now() 
      WHERE id = $1 RETURNING *`,
    [booking_id]
  );
  if (updated_booking_result.rows.length === 0) {
    throw new app_error_default(404, "Not Found", [
      { field: "id", message: "No bookings found" }
    ]);
  }
  const updated_booking = updated_booking_result.rows[0];
  const updated_available_seats = updated_booking.tickets_booked + event.available_seats;
  await pool.query(
    `UPDATE events SET available_seats = $1, updated_at = now() WHERE id = $2`,
    [updated_available_seats, event.id]
  );
  return updated_booking;
};
var booking_service = {
  book_event_ticket,
  get_user_bookings,
  cancel_bookings
};

// src/modules/booking/booking.controller.ts
var book_event_ticket2 = async (req, res, next) => {
  try {
    if (!req?.user) {
      throw new app_error_default(401, "unauthorized", [
        { field: "authorization", message: "Access token is required" }
      ]);
    }
    const body = req?.body || void 0;
    if (!body || Object.keys(req.body).length === 0) {
      throw new app_error_default(400, "invalid data", [
        { field: "body", message: "Data is required" }
      ]);
    }
    if (Object.keys(req.body).length > 2) {
      throw new app_error_default(400, "invalid data", [
        { field: "body", message: "More than required data has been sent." }
      ]);
    }
    const result = await booking_service.book_event_ticket(req?.user.id, body);
    response_structure_default(res, {
      message: "Tickets booked successfully",
      status_code: 201,
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var get_user_bookings2 = async (req, res, next) => {
  try {
    if (!req?.user) {
      throw new app_error_default(401, "unauthorized", [
        { field: "authorization", message: "Access token is required" }
      ]);
    }
    const result = await booking_service.get_user_bookings(req?.user.id);
    response_structure_default(res, {
      message: "Bookings retrieved successfully",
      status_code: 200,
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var cancel_bookings2 = async (req, res, next) => {
  try {
    const booking_id = req.params.id;
    console.log(booking_id);
    if (!booking_id || Number.isNaN(Number(booking_id))) {
      throw new app_error_default(400, "invalid booking id", [
        { field: "id", message: "Booking id is required" }
      ]);
    }
    if (!req?.user) {
      throw new app_error_default(401, "unauthorized", [
        { field: "authorization", message: "Access token is required" }
      ]);
    }
    const result = await booking_service.cancel_bookings(Number(booking_id), req.user.id);
    response_structure_default(res, {
      status_code: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var booking_controller = {
  book_event_ticket: book_event_ticket2,
  get_user_bookings: get_user_bookings2,
  cancel_bookings: cancel_bookings2
};

// src/modules/booking/booking.route.ts
var router3 = Router3();
router3.post("/", auth_middleware_default("organizer", "attendee"), booking_controller.book_event_ticket);
router3.get("/", auth_middleware_default(), booking_controller.get_user_bookings);
router3.patch("/:id/cancel", auth_middleware_default(), booking_controller.cancel_bookings);
var booking_router = router3;

// src/app.ts
var app = express();
var corsOptions = {
  origin: "*",
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.use("/api/v1/auth", auth_router);
app.use("/api/v1/events", event_router);
app.use("/api/v1/bookings", booking_router);
app.use(error_middleware_default);
var app_default = app;

// src/server.ts
var main = async () => {
  await db_default();
  app_default.listen(env_default.port, () => {
    console.log("Server is running on Port: ", env_default.port);
  });
};
main();
//# sourceMappingURL=server.js.map