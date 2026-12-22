# CinePremium Nepal

> Luxury cinema ticketing for Nepal — browse showtimes, pick seats across real multiplex layouts, pay, and receive a holographic mobile ticket.

[![CI](https://github.com/surajdhitalstack/cinepremium/actions/workflows/ci.yml/badge.svg)](https://github.com/surajdhitalstack/cinepremium/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/surajdhitalstack/cinepremium)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479a1?logo=mysql&logoColor=white)](https://www.mysql.com)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

CinePremium Nepal is a full-stack movie ticketing portal built for the Nepali market. It combines a bold neo-brutalist React interface with an Express + MySQL backend for real-time seat reservations, JWT authentication, an admin console, and dynamic ticket generation.

![CinePremium home page](docs/screenshots/home.png)

## Screenshots

| Screening catalog | Seat selection |
| --- | --- |
| ![Movie catalog](docs/screenshots/movies.png) | ![Seat matrix](docs/screenshots/seat-selection.png) |
| **Payment gateway** | **Holographic ticket** |
| ![Payment modal](docs/screenshots/payment.png) | ![Ticket](docs/screenshots/ticket.png) |
| **Authentication** | **Mobile** |
| ![Auth modal](docs/screenshots/auth.png) | ![Mobile home](docs/screenshots/mobile.png) |

## Features

- **Movie catalog** — now-showing titles with poster grid and spotlight deck views, language filters, ratings, and hover trailers. Upcoming premieres and VIP experiences are showcased separately.
- **Per-hall seating layouts** — 10 real Nepali cinema locations, each with its own row/column layout and aisle gaps. Seats are tiered into Standard (NPR 450), Luxury (NPR 700), and Royal (NPR 1000), plus 13% VAT at checkout.
- **Real-time seat availability** — occupied seats are persisted per show (`hall + movie + slot`) in MySQL and polled every 10 seconds, so bookings and admin releases appear live.
- **Accounts & auth** — register/login with bcrypt-hashed passwords and JWT sessions; guest checkout is supported for the auth prompt flow.
- **Payment flow** — eSewa, Khalti, IME Pay, and Card/SCT provider forms with validation and an order summary voucher.
- **Holographic tickets** — interactive 3D ticket with hologram foil, seat pass selector, QR verification, print/save voucher, and a personal booking ledger (`MY TICKETS`).
- **Admin console** — add/delete movies, reset the catalog to defaults, audit all tickets, and release seats from a show.
- **Dark / light theme** — header toggle with persisted preference (`localStorage`), system-preference default, and an anti-flash init script.
- **Responsive & accessible** — mobile-first layouts, keyboard-friendly controls, reduced-motion friendly animations.
- **MySQL persistence** — movies, users, tickets, and occupied seats survive restarts; the server seeds default movies automatically.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, Motion (Framer Motion), lucide-react |
| Backend | Node.js, Express 4, Vite middleware (dev), esbuild (prod bundle) |
| Database | MySQL 8 via `mysql2/promise` |
| Auth | `bcryptjs`, `jsonwebtoken` (HS256, 7-day tokens) |
| Tooling | `tsx`, TypeScript (`tsc --noEmit`), GitHub Actions, Dependabot |

## Architecture

```mermaid
flowchart LR
  Browser["React SPA<br/>(src/)"]
  Express["Express server<br/>(server.ts)"]
  MySQL[("MySQL<br/>movies · tickets<br/>occupied_seats · users")]

  Browser -->|"/api/* JSON"| Express
  Express -->|"mysql2 pool"| MySQL
```

A single Node process serves the API and the frontend (Vite middleware in dev, static `dist/` in production). Full details, component map, and request lifecycle are in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Getting started

### Prerequisites

- Node.js 20 or newer (Node 24 recommended)
- npm
- MySQL 8 running locally (Homebrew, XAMPP, Docker, or a remote server)

### 1. Clone and install

```bash
git clone https://github.com/surajdhitalstack/cinepremium.git
cd cinepremium
npm install
```

### 2. Create the database

```bash
mysql -u root < database/schema.sql
```

Or, if your root user has a password:

```bash
mysql -u root -p < database/schema.sql
```

The server seeds the 9 default movies on first start when the `movies` table is empty.

### 3. Configure environment variables

```bash
cp .env.example .env
```

Then edit `.env` if your MySQL credentials differ from the defaults. `.env` is gitignored.

| Variable | Description | Default |
| --- | --- | --- |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_USER` | MySQL user | `root` |
| `DB_PASSWORD` | MySQL password | empty |
| `DB_NAME` | Database name | `cinepremium` |
| `JWT_SECRET` | Secret for signing JWTs | dev fallback — **change in production** |
| `ADMIN_ID` | Admin login id | `admin` |
| `ADMIN_EMAIL` | Admin email | `admin@cinepremium.com` |
| `ADMIN_PASSWORD` | Admin password | dev fallback — **change in production** |

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The Express API and Vite dev server run together on port `3000`.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start API + Vite dev server (`tsx server.ts`) |
| `npm run build` | Build the frontend (`vite build`) and server bundle (`dist/server.cjs`) |
| `npm start` | Run the production server (`node dist/server.cjs`) |
| `npm run preview` | Preview the Vite production build |
| `npm run lint` | Type-check with `tsc --noEmit` |

## API overview

All endpoints are JSON under `/api`. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/movies` | — | List movies |
| `POST` | `/api/movies` | Admin | Add a movie |
| `DELETE` | `/api/movies/:id` | Admin | Delete a movie |
| `POST` | `/api/movies/reset` | Admin | Reset to default catalog |
| `GET` | `/api/occupied-seats` | — | Occupied seats for a show (`hall`, `movieId`, `slot`) |
| `POST` | `/api/tickets` | — | Create a ticket and reserve seats |
| `GET` | `/api/my-tickets` | — | Tickets for an email (`email`) |
| `GET` | `/api/admin/all-tickets` | Admin | Audit all tickets |
| `POST` | `/api/admin/release-seats` | Admin | Release seats from a show |
| `POST` | `/api/auth/register` | — | Register a user |
| `POST` | `/api/auth/login` | — | Login (user or admin) |

Request/response examples and status codes: [`docs/API.md`](docs/API.md).

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — system design, frontend/backend structure, seating model
- [`docs/API.md`](docs/API.md) — REST API reference
- [`docs/DATABASE.md`](docs/DATABASE.md) — schema, setup, backups
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — production build, environment, security checklist
- [`database/schema.sql`](database/schema.sql) — canonical MySQL schema

## Project structure

```text
.
├── .github/                 # CI workflow, issue/PR templates, Dependabot
├── database/schema.sql      # MySQL schema
├── docs/                    # Architecture, API, database, deployment docs
├── public/                  # Static assets (favicon)
├── src/
│   ├── components/          # React UI components
│   ├── assets/images/       # Bundled poster fallbacks
│   ├── data.ts              # Catalog, halls, time slots, seat layouts
│   ├── types.ts             # Shared TypeScript types
│   ├── App.tsx              # Main app state and flow
│   └── main.tsx             # React entry point
├── server.ts                # Express API + MySQL + Vite/static serving
├── vite.config.ts
└── package.json
```

## Roadmap & maintenance

Active development is tracked in [GitHub Issues](https://github.com/surajdhitalstack/cinepremium/issues) and [Pull Requests](https://github.com/surajdhitalstack/cinepremium/pulls). Planned/needed work includes:

- [ ] Server-side payment verification (replace the simulated gateway)
- [ ] Real-time seat updates via WebSockets or SSE
- [ ] Automated integration tests for API endpoints
- [ ] Docker Compose setup for app + MySQL
- [ ] Self-hosted movie artwork
- [ ] Email/SMS ticket delivery

## Contributing

Contributions are welcome! Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening an issue or PR. This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). For security issues, follow [`SECURITY.md`](SECURITY.md).

## License

Licensed under the [Apache License 2.0](LICENSE).

---

Built and maintained by [Suraj Dhital](https://github.com/surajdhitalstack).
