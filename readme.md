# Event Hive
Event & Ticket Booking Platform

A scalable, modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

Live Url: https://event-hive-pink.vercel.app


### Getting Started
1. Clone the repository
```bash
git clone https://github.com/Shahriar-Hossain-Alvi/eventhive-api.git
```

2. Install dependencies
```bash
cd eventhive-api
npm install 
```

3. Create a `.env` file and add the following environment variables or check the `.env.example` file:
```text
PORT=3000
DATABASE_URL="db_url"
JWT_SECRET="supersecret"
JWT_EXPIRES_IN='1d'
```

4. Start the development server
```bash
npm run dev
```

5. Video Link
```text
Video 1: https://drive.google.com/file/d/19TU4dtArPwMnAaVcgdRYcM3kmkVezGHA/view?usp=sharing

Video 2: https://drive.google.com/file/d/1kmBjZ55AklrV14xgxy48ecNLFFj-X_gy/view?usp=sharing
```

### API Documentation

#### Authentication

Most protected endpoints require a JWT in the `Authorization` header:

```text
Authorization: Bearer <token>
Authorization: <token>
```

The server also accepts the token directly without the `Bearer` prefix. Supported roles are `attendee` and `organizer`.

#### Response format

Successful responses use this structure:

```json
{
  "success": true,
  "message": "Human-readable success message",
  "data": {}
}
```

Error responses use this structure:

```json
{
  "success": false,
  "message": "Error summary",
  "errors": [
    {
      "field": "field_name",
      "message": "Specific error description"
    }
  ]
}
```

#### Status codes

- `200 OK`: Successful GET, PATCH, DELETE requests.
- `201 Created`: Successful POST request resulting in resource creation.
- `400 Bad Request`: invalid input, sold-out/insufficient seats, booking or cancelling for an event that already passed, total_seats lower than tickets sold, or deletion prohibited due to active bookings.
- `401 Unauthorized`: Missing, expired, or invalid JWT token.
- `403 Forbidden`: Valid token but insufficient role permissions, an organizer booking their own event, or attempting to access/modify resources owned by another user.
- `404 Not Found`: Requested resource (event, booking, user) does not exist.
- `409 Conflict`: Duplicate unique email, or conflicting state (e.g., cancelling an already cancelled booking).
- `500 Internal Server Error`: Unexpected server or database failure.


---

### Auth endpoints

#### Sign up

```http
POST /api/v1/auth/signup
```

Request body:

```json
{
  "name": "Alex Doe",
  "email": "alex@example.com",
  "password": "password123",
  "role": "attendee" // optional. [attendee, organizer]
}
```

Example response (`201 Created`):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Alex Doe",
    "email": "alex@example.com",
    "role": "attendee",
    "created_at": "2026-01-01T10:00:00.000Z",
    "updated_at": "2026-01-01T10:00:00.000Z"
  }
}
```

Notes:
- `409 Conflict` is returned when the email is already registered.
- The response does not include the password.

#### Login

```http
POST /api/v1/auth/login
```

Request body:

```json
{
  "email": "alex@example.com",
  "password": "password123"
}
```

Example response (`200 OK`):

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt token",
    "user": {
      "id": 1,
      "name": "Alex Doe",
      "email": "alex@example.com",
      "role": "attendee"
    }
  }
}
```

---

### Event endpoints

#### Create an event

```http
POST /api/v1/events
Authorization: Bearer <organizer-token>
```

Request body:

```json
{
  "title": "Tech Meetup",
  "description": "A community meetup for developers",
  "category": "Technology",
  "date": "2026-12-20T18:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 100,
  "price": 500
}
```

All fields in the request body are required. `total_seats` must be a positive integer, and `price` must be zero or greater.

Example response (`201 Created`):

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 10,
    "title": "Tech Meetup",
    "description": "A community meetup for developers",
    "category": "Technology",
    "date": "2026-12-20T18:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 100,
    "available_seats": 100,
    "price": "500.00",
    "organizer_id": 1,
    "created_at": "2026-12-01T10:00:00.000Z",
    "updated_at": "2026-12-01T10:00:00.000Z"
  }
}
```

Requires the `organizer` role.

#### Get all events

```http
GET /api/v1/events
GET /api/v1/events?search=title
```

The optional `search` query parameter performs a case-insensitive search against event titles and descriptions. Events are returned newest first.

Example response (`200 OK`):

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 10,
      "title": "Tech Meetup",
      "description": "A community meetup for developers",
      "category": "Technology",
      "date": "2026-12-20T18:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 100,
      "available_seats": 100,
      "price": "500.00",
      "organizer_id": 1,
      "created_at": "2026-12-01T10:00:00.000Z",
      "updated_at": "2026-12-01T10:00:00.000Z"
    }
  ]
}
```

This endpoint does not require authentication.

#### Get a single event

```http
GET /api/v1/events/:id
Authorization: Bearer <token>
```

The `id` path parameter must be a number. The response includes the event organizer's public information.

Example response (`200 OK`):

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": {
    "id": 10,
    "title": "Tech Meetup",
    "description": "A community meetup for developers",
    "category": "Technology",
    "date": "2026-12-20T18:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 100,
    "available_seats": 100,
    "price": "500.00",
    "organizer_id": 1,
    "created_at": "2026-12-01T10:00:00.000Z",
    "updated_at": "2026-12-01T10:00:00.000Z",
    "organizer": {
      "id": 1,
      "name": "Alex Organizer",
      "email": "organizer@example.com"
    }
  }
}
```

Requires any valid authenticated role.

#### Update an event

```http
PATCH /api/v1/events/:id
Authorization: Bearer <organizer-token>
```

Send only the fields to change:

```json
{
  "title": "Updated Tech Meetup",
  "total_seats": 120,
  "price": 600
}
```

Supported fields: `title`,  `description`, `category`, `date`, `location`, `total_seats`, `price`

Example response (`200 OK`):

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 10,
    "title": "Updated Tech Meetup",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 120,
    "available_seats": 120,
    "price": "600.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

When `total_seats` is changed, the server recalculates `available_seats` from confirmed bookings. The new total cannot be lower than the number of confirmed tickets sold.

Requires the `organizer` role and ownership of the event. `403 Forbidden` is returned for an event owned by another organizer.

#### Delete an event

```http
DELETE /api/v1/events/:id
Authorization: Bearer <organizer-token>
```

Example response (`200 OK`):

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Requires the `organizer` role and ownership of the event. An event cannot be deleted while it has confirmed bookings.

---

### Booking endpoints

#### Book event tickets

```http
POST /api/v1/bookings
Authorization: Bearer <token>
```

Request body:

```json
{
  "event_id": 10,
  "tickets_booked": 2
}
```

Both fields are required. `tickets_booked` must be positive and must not exceed the event's available seats.

Example response (`201 Created`):

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 25,
    "event_id": 10,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "confirmed",
    "created_at": "2026-12-01T10:30:00.000Z",
    "updated_at": "2026-12-01T10:30:00.000Z"
  }
}
```

The booking status is `confirmed`, and the event's available seats are reduced by `tickets_booked`. Requires the `attendee` or `organizer` role, except that an organizer cannot book tickets for their own event.

#### Get the current user's bookings

```http
GET /api/v1/bookings
Authorization: Bearer <token>
```

Example response (`200 OK`):

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 25,
      "event": {
        "id": 10,
        "title": "Tech Meetup",
        "date": "2026-12-20T18:00:00.000Z",
        "location": "Dhaka"
      },
      "tickets_booked": 2,
      "total_price": "1000.00",
      "status": "confirmed",
      "created_at": "2026-12-01T10:30:00.000Z"
    }
  ]
}
```

Returns only bookings belonging to the authenticated user. Requires any valid authenticated role.

#### Cancel a booking

```http
PATCH /api/v1/bookings/:id/cancel
Authorization: Bearer <token>
```

Example response (`200 OK`):

```json
{
  "success": true,
  "message": "Bookings cancelled successfully",
  "data": {
    "id": 25,
    "event_id": 10,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "cancelled",
    "created_at": "2026-12-01T10:30:00.000Z",
    "updated_at": "2026-12-01T11:00:00.000Z"
  }
}
```

Cancelling a booking sets its status to `cancelled` and restores its tickets to the event's available seats. A booking cannot be cancelled after the event date, cannot belong to another user, and cannot already be cancelled.
