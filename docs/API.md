# API Reference

Base URL (local): `http://localhost:3000`

All request and response bodies are JSON. Errors use `{ "error": "message" }` with an appropriate HTTP status code. Protected endpoints require `Authorization: Bearer <token>`.

## Authentication

### `POST /api/auth/register`

Create a user account. Emails containing `admin` are rejected to reserve the admin identity.

Request:

```json
{ "name": "Demo Patron", "email": "demo@example.com", "password": "secret123" }
```

Response `200`:

```json
{
  "success": true,
  "user": { "name": "Demo Patron", "email": "demo@example.com" },
  "token": "<jwt>"
}
```

Errors: `400` missing fields, `409` email already registered, `500` database error.

### `POST /api/auth/login`

Log in as a regular user or the administrator.

Request:

```json
{ "email": "demo@example.com", "password": "secret123" }
```

Response `200`:

```json
{
  "success": true,
  "user": { "name": "Demo Patron", "email": "demo@example.com" },
  "token": "<jwt>"
}
```

Admin logins (matching `ADMIN_ID` or `ADMIN_EMAIL`) return `user.isAdmin: true` and a token with `isAdmin: true`.

Errors: `400` missing fields, `401` invalid credentials, `404` user not found, `500` database error.

## Movies

### `GET /api/movies`

Returns all movies in the catalog.

```json
{
  "movies": [
    {
      "id": "m1",
      "title": "The Odyssey",
      "genre": "Epic Action • Fantasy • Mythology",
      "rating": 9.4,
      "duration": 165,
      "language": "English (IMAX Laser 70mm / Dolby Atmos)",
      "image": "https://...",
      "backdrop": "https://...",
      "description": "...",
      "gradient": "from-blue-600/30 to-slate-950/90",
      "trailer": "Mzw2ttJD2qQ"
    }
  ]
}
```

### `POST /api/movies` — admin

Add a movie. Required fields: `title`, `genre`, `duration`, `image`, `description`. Optional: `rating` (default `8.0`), `language` (default `Nepali (2D)`), `gradient`. The server generates an id like `m-<timestamp>`.

Response `200`: `{ "success": true, "movie": { ... } }`.

### `DELETE /api/movies/:id` — admin

Delete a movie by id. Response `200`: `{ "success": true, "message": "Movie deleted successfully" }`.

### `POST /api/movies/reset` — admin

Delete all movies and re-seed the 9 default titles. Response `200`: `{ "success": true, "movies": [...] }`.

## Seats & tickets

### `GET /api/occupied-seats`

Query: `hall`, `movieId`, `slot` (all required).

Response `200`:

```json
{ "seats": ["A1", "A2", "G5"] }
```

Errors: `400` missing query params, `500` database error.

### `POST /api/tickets`

Create a ticket and mark its seats occupied.

Request:

```json
{
  "ticketId": "CPN-538326",
  "movieId": "m1",
  "movieTitle": "The Odyssey",
  "hall": "QFX Chhaya Center, Thamel",
  "slot": "01:30 PM",
  "seats": ["A1", "A2"],
  "totalPrice": 1017,
  "paymentMethod": "esewa",
  "userEmail": "demo@example.com",
  "userName": "Demo Patron"
}
```

Required: `ticketId`, `movieId`, `movieTitle`, `hall`, `slot`, `seats`, `totalPrice`, `paymentMethod`. `userEmail` / `userName` default to `"guest"` / `"Guest Patron"`.

Response `200`:

```json
{
  "success": true,
  "ticket": {
    "ticketId": "CPN-538326",
    "movieId": "m1",
    "movieTitle": "The Odyssey",
    "hall": "QFX Chhaya Center, Thamel",
    "slot": "01:30 PM",
    "seats": ["A1", "A2"],
    "totalPrice": 1017,
    "paymentMethod": "esewa",
    "userEmail": "demo@example.com",
    "userName": "Demo Patron",
    "createdAt": "2026-12-22T08:30:00.000Z"
  }
}
```

Errors: `400` missing fields, `500` database error.

### `GET /api/my-tickets`

Query: `email` (required). Returns tickets for that email, newest first.

Response `200`:

```json
{
  "tickets": [
    {
      "ticketId": "CPN-538326",
      "movieId": "m1",
      "movieTitle": "The Odyssey",
      "hall": "QFX Chhaya Center, Thamel",
      "slot": "01:30 PM",
      "seats": ["A1", "A2"],
      "totalPrice": 1017,
      "paymentMethod": "esewa",
      "userEmail": "demo@example.com",
      "userName": "Demo Patron",
      "createdAt": "..."
    }
  ]
}
```

Errors: `400` missing email, `500` database error.

## Admin

### `GET /api/admin/all-tickets` — admin

Returns every ticket, newest first: `{ "tickets": [...] }` (same shape as `/api/my-tickets`).

### `POST /api/admin/release-seats` — admin

Release specific seats from a show and remove them from matching tickets.

Request:

```json
{
  "hall": "QFX Chhaya Center, Thamel",
  "movieId": "m1",
  "slot": "01:30 PM",
  "seats": ["A1", "A2"]
}
```

Response `200`: `{ "success": true, "released": ["A1", "A2"], "message": "Seats released successfully" }`.

Errors: `400` missing/invalid params, `500` database error.

## Status codes summary

| Code | Meaning |
| --- | --- |
| `200` | Success |
| `400` | Missing or invalid parameters |
| `401` | Missing/invalid credentials or admin token |
| `403` | Authenticated but not an admin |
| `404` | User not found |
| `409` | Email already registered |
| `500` | Database/server error |
