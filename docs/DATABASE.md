# Database

CinePremium uses MySQL 8 (via `mysql2/promise`). The canonical schema lives in [`database/schema.sql`](../database/schema.sql).

## Setup

```bash
mysql -u root -p < database/schema.sql
```

This creates the `cinepremium` database and four tables. On first boot, the server seeds the `movies` table with 9 default titles if it is empty. You can also reset the catalog from the admin panel (`POST /api/movies/reset`).

## Tables

### `movies`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `VARCHAR(64)` | Primary key (e.g. `m1`, `m-<timestamp>`) |
| `title` | `VARCHAR(255)` | Required |
| `genre` | `VARCHAR(255)` | |
| `rating` | `DECIMAL(3,1)` | |
| `duration` | `INT` | Minutes |
| `language` | `VARCHAR(255)` | |
| `image` | `TEXT` | Poster URL |
| `backdrop` | `TEXT` | Hero image URL |
| `description` | `TEXT` | |
| `gradient` | `VARCHAR(255)` | Tailwind gradient classes for fallback art |
| `trailer` | `VARCHAR(64)` | YouTube video id |

### `tickets`

| Column | Type | Notes |
| --- | --- | --- |
| `ticket_id` | `VARCHAR(128)` | Primary key (e.g. `CPN-538326`) |
| `movie_id` | `VARCHAR(64)` | References `movies.id` (logical) |
| `movie_title` | `VARCHAR(255)` | Denormalized for history |
| `hall` | `VARCHAR(128)` | Cinema hall name |
| `slot` | `VARCHAR(128)` | Showtime, e.g. `01:30 PM` |
| `seats` | `LONGTEXT` | JSON array of seat ids |
| `total_price` | `DECIMAL(10,2)` | Includes 13% VAT |
| `payment_method` | `VARCHAR(64)` | `esewa` / `khalti` / `imepay` / `card` |
| `user_email` | `VARCHAR(255)` | Indexed |
| `user_name` | `VARCHAR(255)` | |
| `created_at` | `TIMESTAMP` | Defaults to current timestamp |

### `occupied_seats`

| Column | Type | Notes |
| --- | --- | --- |
| `key` | `VARCHAR(255)` | Primary key: `${hall}_${movieId}_${slot}` with whitespace, `,`, and `/` replaced by `_` |
| `seats` | `LONGTEXT` | JSON array of occupied seat ids |

`POST /api/tickets` upserts this row (`ON DUPLICATE KEY UPDATE`). `POST /api/admin/release-seats` removes seats from the array.

### `users`

| Column | Type | Notes |
| --- | --- | --- |
| `email` | `VARCHAR(255)` | Primary key, stored lowercase |
| `name` | `VARCHAR(255)` | |
| `password` | `VARCHAR(255)` | bcrypt hash |
| `created_at` | `TIMESTAMP` | Defaults to current timestamp |

The administrator is not stored in `users`; admin credentials are environment variables.

## Relationships

There are no foreign-key constraints. Tickets keep a denormalized `movie_title` so history remains readable even if a movie is deleted. `occupied_seats.key` is derived from `(hall, movie_id, slot)`, matching the fields stored on each ticket.

## Legacy data

`tickets_backup.json` and `users.json` are snapshots from the earlier JSON-file storage layer. They are not read or written by the current server and are kept only for historical reference. Do not store new data in them.

## Backup & restore

```bash
# Backup
mysqldump -u root -p cinepremium > cinepremium-backup.sql

# Restore
mysql -u root -p cinepremium < cinepremium-backup.sql
```

For production, enable scheduled `mysqldump` (or managed MySQL snapshots) and store backups outside the web server.
