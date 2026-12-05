# EventHive - Event Management API

## Project Overview

EventHive is an Event Management API built with Node.js, Express.js, TypeScript and PostgreSQL.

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
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd lvl-02_ASS_02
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

| Method | Endpoint              | Description         | Access |
| ------ | --------------------- | ------------------- | ------ |
| POST   | `/api/v1/auth/signup` | Register a new user | Public |
| POST   | `/api/v1/auth/login`  | Login to an account | Public |

### 2. Event APIs

| Method | Endpoint             | Description        | Access    |
| ------ | -------------------- | ------------------ | --------- |
| POST   | `/api/v1/events`     | Create a new event | Organizer |
| GET    | `/api/v1/events`     | Get all events     | Public    |
| GET    | `/api/v1/events/:id` | Get a single event | Public    |
| PATCH  | `/api/v1/events/:id` | Update an event    | Organizer |
| DELETE | `/api/v1/events/:id` | Delete an event    | Organizer |

### 3. Booking APIs

| Method | Endpoint                      | Description         | Access             |
| ------ | ----------------------------- | ------------------- | ------------------ |
| POST   | `/api/v1/bookings`            | Book event tickets  | Authenticated User |
| GET    | `/api/v1/bookings`            | Get user's bookings | Authenticated User |
| PATCH  | `/api/v1/bookings/:id/cancel` | Cancel a booking    | Authenticated User |

### User Roles

- **Attendee:** Can browse events and manage their bookings.
- **Organizer:** Can create, update, and delete events.
- **Public:** Endpoints accessible without authentication.
