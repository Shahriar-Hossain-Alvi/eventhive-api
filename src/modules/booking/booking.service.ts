import { pool } from "../../config/db";
import AppError from "../../utils/app_error";
import type { IBookingEventTicket } from "./booking.interface";

const book_event_ticket = async (
  user_id: number,
  data: IBookingEventTicket,
) => {
  if (!data.event_id || !data.tickets_booked) {
    throw new AppError(400, "invalid data", [
      {
        field: "data",
        message: "Both user_id and tickets_booked are required",
      },
    ]);
  }

  if(data.tickets_booked <=0){
    throw new AppError(400, "invalid data", [
      {
        field: "data",
        message: "tickets_booked must be greater than 0",
      },
    ]);
  }

  const { event_id, tickets_booked } = data;

  // Find the event
  const get_event_result = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [event_id],
  );

  if (get_event_result.rows.length === 0) {
    throw new AppError(404, "event not found", [
      { field: "id", message: "Event not found" },
    ]);
  }

  const event_data = get_event_result.rows[0];

  // Check if the organizer is booking their own event
  if (event_data.organizer_id == user_id) {
    throw new AppError(403, "Forbidden", [
      {
        field: "organizer_id",
        message: "Organizer cannot book their own event",
      },
    ]);
  }

  // check if the event date has passed
  const todays_date = new Date().toISOString().split("T")[0]!;
  const event_date = new Date(event_data.date).toISOString().split("T")[0]!;
  const is_date_passed = event_data.date ? event_date < todays_date : false;

  if (is_date_passed) {
    throw new AppError(400, "event date has passed", [
      { field: "date", message: "Event date has passed" },
    ]);
  }

  // Check if the event has enough available seats
  if (event_data.available_seats < tickets_booked) {
    throw new AppError(400, "Insufficient Seats", [
      { field: "tickets_booked", message: "Insufficient Seats" },
    ]);
  }

  // calculate ticket price based of selected tickets
  const total_ticket_price = event_data.price * tickets_booked;

  // decrease the available seats in events table
  const updated_available_seats = event_data.available_seats - tickets_booked;

  // insert the booking in db
  const booking_result = await pool.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
    [event_id, user_id, tickets_booked, total_ticket_price, "confirmed"],
  );

  // update the available seats in events table
  await pool.query(
    `UPDATE events SET available_seats = $1, updated_at = now() WHERE id = $2`,
    [updated_available_seats, event_id],
  );

  return booking_result.rows[0];
};

const get_user_bookings = async (user_id: number) => {
  const booking_result = await pool.query(
    `SELECT * FROM bookings 
    WHERE attendee_id = $1 
    ORDER BY created_at DESC`,
    [user_id],
  );

  const booking_data = booking_result.rows;

  let bookings = [];

  if (booking_data.length > 0) {
    for (let i = 0; i < booking_data.length; i++) {
      const event_result = await pool.query(
        `SELECT * FROM events WHERE id = $1`,
        [booking_data[i].event_id],
      );
      const event_data = event_result.rows[0];
      const constructed_data = {
        id: booking_data[i].id,
        event: {
          id: event_data.id,
          title: event_data.title,
          date: event_data.date,
          location: event_data.location,
        },
        tickets_booked: booking_data[i].tickets_booked,
        total_price: booking_data[i].total_price,
        status: booking_data[i].status,
        created_at: booking_data[i].created_at,
      };

      bookings.push(constructed_data);
    }
  }

  return bookings;
};

const cancel_bookings = async (booking_id: number, user_id: number) => {
  // Find the booking
  const booking_result = await pool.query(
    `SELECT * FROM bookings 
        WHERE id = $1`,
    [booking_id],
  );

  // Check if the booking exists
  if (booking_result.rows.length === 0) {
    throw new AppError(404, "Not Found", [
      { field: "id", message: "No bookings found" },
    ]);
  }

  const booking = booking_result.rows[0];

  // 403 if the user is not the attendee
  if (booking.attendee_id != user_id) {
    throw new AppError(403, "Forbidden", [
      { field: "attendee_id", message: "booking belongs to another user" },
    ]);
  }

  // 409 if the booking has already been cancelled
  if (booking.status == "cancelled") {
    throw new AppError(409, "Conflict", [
      { field: "status", message: "Booking has already been cancelled" },
    ]);
  }

  const event_result = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    booking.event_id,
  ]);

  //   add the tickets back to events table
  if (event_result.rows.length === 0) {
    throw new AppError(404, "Not Found", [
      { field: "id", message: "No events found" },
    ]);
  }

  const event = event_result.rows[0];

  //   check if the event date has passed
  const todays_date = new Date().toISOString().split("T")[0]!;
  const event_date = new Date(event.date).toISOString().split("T")[0]!;
  const is_date_passed = event.date ? event_date < todays_date : false;

  // 400 if trying to cancel a booking after the event has started
  if (is_date_passed) {
    throw new AppError(
      400,
      "a booking cannot be cancelled after the event has started",
      [
        {
          field: "date",
          message: "a booking cannot be cancelled after the event has started",
        },
      ],
    );
  }

  //   update the status
  const updated_booking_result = await pool.query(
    `UPDATE bookings SET status = 'cancelled', updated_at = now() 
      WHERE id = $1 RETURNING *`,
    [booking_id],
  );

  if (updated_booking_result.rows.length === 0) {
    throw new AppError(404, "Not Found", [
      { field: "id", message: "No bookings found" },
    ]);
  }

  const updated_booking = updated_booking_result.rows[0];

  const updated_available_seats =
    updated_booking.tickets_booked + event.available_seats;

  await pool.query(
    `UPDATE events SET available_seats = $1, updated_at = now() WHERE id = $2`,
    [updated_available_seats, event.id],
  );

  return updated_booking;
};

export const booking_service = {
  book_event_ticket,
  get_user_bookings,
  cancel_bookings,
};
