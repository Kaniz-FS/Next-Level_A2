# EventHive - Event Management API

## Project Overview

EventHive is an Event & Ticket Booking Platform built with Node.js, Express.js, TypeScript, and PostgreSQL.

It provides a platform where users can register and log in as attendees or organizers. Organizers can create, manage, and delete events, while attendees can browse events, book tickets, view their bookings, and cancel bookings.

The API uses JWT-based authentication and role-based authorization to secure protected routes.

## Features

- User registration and login
- JWT-based authentication
- Role-based access control (Attendee and Organizer)
- Create, update, delete, and view events
- Search events by title and description
- Book event tickets
- View booking history
- Cancel bookings
- Automatic seat restoration after booking cancellation

## Installation & Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/Kaniz-FS/Next-Level_A2
```

### 2. Navigate to the Project Directory

```bash
cd Next-Level_A2
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and add the following variables:

```env
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
PORT=4000
```

An `.env.example` file is also provided in the repository as a reference for the required environment variables.

### 5. Run the Application

**Development Mode:**

```bash
npm run dev
```

**Build the Project:**

```bash
npm run build
```

**Start the Production Server:**

```bash
npm start
```

## API Documentation

### Base URL

```text
/api/v1
```

### Authentication

Protected endpoints require a JWT access token in the Authorization header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### 1. Authentication APIs

#### 1.1 Register User

- **Method:** POST
- **Endpoint:** `/api/v1/auth/signup`
- **Access:** Public

**Request Body:**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

- `role` is optional and defaults to `attendee`.
- Allowed roles: `attendee`, `organizer`.

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**Error Responses:**

- `400` - Validation failure
- `409` - Email already registered

#### 1.2 Login User

- **Method:** POST
- **Endpoint:** `/api/v1/auth/login`
- **Access:** Public

**Request Body:**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "YOUR_JWT_TOKEN",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

**Error Responses:**

- `400` - Validation failure
- `401` - Invalid email or password

The same error message is returned for both invalid email and invalid password.

### 2. Event APIs

#### 2.1 Create Event

- **Method:** POST
- **Endpoint:** `/api/v1/events`
- **Access:** Protected (Organizer only)

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Business Rules:**

- The organizer ID is extracted from the authenticated user's JWT (`req.user.id`).
- `available_seats` is initialized with the value of `total_seats`.

**Error Responses:**

- `400` - Validation failure
- `401` - Missing or invalid token
- `403` - Caller is not an organizer

#### 2.2 Get All Events

- **Method:** GET
- **Endpoint:** `/api/v1/events`
- **Access:** Public

**Optional Query Parameter:**

| Parameter | Description                                                   |
| --------- | ------------------------------------------------------------- |
| `search`  | Case-insensitive partial search on event title or description |

**Example:**

```text
/api/v1/events?search=TypeScript
```

When the search parameter is omitted, all events are returned, ordered by `created_at` descending (newest first).

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

An empty result returns `200 OK` with `"data": []`.

#### 2.3 Get Single Event

- **Method:** GET
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Public

**Example:**

```text
/api/v1/events/1
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Error Responses:**

- `400` - Invalid event ID
- `404` - Event not found

#### 2.4 Update Event

- **Method:** PATCH
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Protected (Organizer who created the event)

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**

Only the fields to be updated should be sent. At least one field is required.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Updatable Fields:**

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

**Business Rules:**

- Only the provided fields are updated.
- When `total_seats` is updated, `available_seats` is recalculated by subtracting the confirmed tickets already sold from the new total.
- If the new total seats are lower than the number of confirmed tickets sold, the update is rejected with `400 Bad Request`.
- Changing the event price affects future bookings only. Existing bookings retain their original `total_price`.

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Error Responses:**

- `400` - Validation failure, empty request body, or total seats lower than confirmed tickets sold
- `401` - Missing or invalid token
- `403` - Organizer is not the event owner
- `404` - Event not found

#### 2.5 Delete Event

- **Method:** DELETE
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Protected (Organizer who created the event)

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Example:**

```text
/api/v1/events/1
```

**Business Rules:**

- An event cannot be deleted if it has any confirmed bookings.
- Remaining cancelled bookings are removed together with the event through cascade deletion.

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Error Responses:**

- `400` - Event has confirmed bookings
- `401` - Missing or invalid token
- `403` - Organizer is not the event owner
- `404` - Event not found

### 3. Booking APIs

#### 3.1 Book Event Tickets

- **Method:** POST
- **Endpoint:** `/api/v1/bookings`
- **Access:** Protected (Attendee or Organizer)

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Business Rules:**

- The event must exist.
- Organizers cannot book their own events.
- Tickets cannot be booked after the event has passed.
- Available seats must be sufficient for the requested tickets.
- `total_price` is calculated by multiplying the event price by the number of tickets booked.
- Available seats are decreased after a successful booking.
- The booking status is initialized as `confirmed`.

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Error Responses:**

- `400` - Validation failure, insufficient seats, or event already passed
- `401` - Missing or invalid token
- `403` - Organizer cannot book their own event
- `404` - Event not found

#### 3.2 Get User Bookings

- **Method:** GET
- **Endpoint:** `/api/v1/bookings`
- **Access:** Protected (Any authenticated user)

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Only the authenticated user's bookings are returned, ordered by newest first.

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty booking list returns `200 OK` with `"data": []`.

**Error Responses:**

- `401` - Missing or invalid token

#### 3.3 Cancel Booking

- **Method:** PATCH
- **Endpoint:** `/api/v1/bookings/:id/cancel`
- **Access:** Protected (Authenticated user who owns the booking)

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Example:**

```text
/api/v1/bookings/1/cancel
```

**Business Rules:**

- The booking must exist.
- Only the booking owner can cancel it.
- An already cancelled booking cannot be cancelled again.
- A booking cannot be cancelled after the event has passed.
- After cancellation, the booking status becomes `cancelled` and the booked tickets are restored to the event's available seats.

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Error Responses:**

- `400` - Invalid booking ID or event already passed
- `401` - Missing or invalid token
- `403` - Booking belongs to another user
- `404` - Booking not found
- `409` - Booking is already cancelled

### User Roles

- **Attendee:** Can browse events, book tickets, view bookings, and cancel their own bookings.
- **Organizer:** Can create, update, and delete their own events.
- **Public:** Can access event listing and event details without authentication.

## Live Deployment

**Live API URL:** https://lvl-02-ass-02.vercel.app/

## Interview Video

**Interview Video Link:** https://drive.google.com/drive/folders/1rj5cff-T5ydZEGZCIYgz4rTPM6RBh9tB?usp=sharing
