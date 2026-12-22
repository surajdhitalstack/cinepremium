# Architecture

CinePremium Nepal is a full-stack, single-repository web application. A single Node.js process serves the REST API and, in development, the Vite middleware; in production it serves the built static assets from `dist/`.

## High-level overview

```mermaid
flowchart LR
  subgraph Client["Browser (React 19 + Vite)"]
    UI["Pages & Components<br/>src/components/*"]
    State["App state<br/>selection, auth, modals"]
    API["fetch() to /api/*"]
    UI --> State --> API
  end

  subgraph Server["Node.js process (server.ts)"]
    Express["Express 4"]
    Auth["JWT + bcrypt auth"]
    Routes["REST routes /api/*"]
    ViteDev["Vite middleware (dev)"]
    Static["Static dist/ (prod)"]
    Express --> Auth --> Routes
    Express --> ViteDev
    Express --> Static
  end

  subgraph Data["MySQL 8"]
    Movies[("movies")]
    Tickets[("tickets")]
    Seats[("occupied_seats")]
    Users[("users")]
  end

  API -->|JSON over HTTP| Express
  Routes -->|mysql2/promise pool| Data
```

## Request lifecycle

1. **Static/UI** — `index.html` loads `src/main.tsx` → `src/App.tsx`. In development, `server.ts` mounts Vite in middleware mode, so HMR and TypeScript/JSX transforms happen inside the same Express process on port `3000`. In production (`NODE_ENV=production`), Express serves the prebuilt `dist/` directory and falls back to `dist/index.html` for SPA routes.
2. **Catalog** — `App` loads the movie list from `GET /api/movies`; the bundled `src/data.ts` catalog is the offline fallback.
3. **Seat availability** — after a hall, movie, and showtime are selected, `GET /api/occupied-seats` fetches booked seats. The client polls this endpoint every 10 seconds so bookings or admin seat releases appear in near real time.
4. **Checkout** — checkout requires a signed-in user. The payment modal collects payment details (eSewa, Khalti, IME Pay, or card), then `POST /api/tickets` writes the ticket and updates `occupied_seats` in one request. The client switches to the holographic ticket view on success.
5. **Admin** — the admin panel calls the protected `/api/movies*` and `/api/admin/*` endpoints with a Bearer JWT whose payload includes `isAdmin: true`. `requireAdmin` middleware verifies the token.

## Frontend structure

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | Top-level state machine: selected movie/hall/slot/seats, auth, modals, success view |
| `src/components/NowShowingCarousel.tsx` | Auto-playing hero spotlight with trailer hover |
| `src/components/MovieGrid.tsx` | Screening catalog (poster grid + deck views, language filters) |
| `src/components/TimeSlots.tsx` | Showtime selector |
| `src/components/SeatGrid.tsx` | Per-hall seating matrix with tier pricing |
| `src/components/Sidebar.tsx` | Booking voucher / order summary |
| `src/components/OnboardingAuthModal.tsx` | Login / register / guest entry |
| `src/components/PaymentModal.tsx` | Payment provider forms and ticket dispatch |
| `src/components/SuccessView.tsx` | Holographic ticket + QR verification |
| `src/components/HolographicTicket.tsx` | Interactive 3D ticket foil |
| `src/components/MyBookingsModal.tsx` | User ticket history (`GET /api/my-tickets`) |
| `src/components/AdminPanelModal.tsx` | Movie CRUD, reset catalog, all tickets, seat release |
| `src/components/UpcomingMovies.tsx` | Upcoming premieres with release filters |
| `src/components/SpecialEvents.tsx`, `ScrollStack.tsx` | VIP experiences & exhibition stack |
| `src/components/Header.tsx`, `Footer.tsx` | Navigation, auth state, footer |
| `src/data.ts` | Static catalog, halls, time slots, seating layouts, pricing tiers |
| `src/types.ts` | Shared TypeScript interfaces |
| `src/lib/utils.ts` | `cn()` class-name helper |

## Backend structure (`server.ts`)

- **Startup** — loads `.env` (if present), connects to MySQL via a `mysql2/promise` pool, seeds the `movies` table with the 9 default titles when empty, then starts Express + Vite.
- **Auth** — `bcryptjs` password hashing, `jsonwebtoken` HS256 tokens (7-day expiry). Admin credentials are server-side only and come from environment variables. Admin tokens carry `isAdmin: true`.
- **Admin guard** — `requireAdmin` accepts `Authorization: Bearer <token>` (or `?token=` / `body.token`), returns `401` when missing/invalid and `403` when not an admin.
- **Seat key** — occupied seats are stored per show as `key = `${hall}_${movieId}_${slot}`` with whitespace, commas, and slashes replaced by `_`. Seats are stored as a JSON string array in `occupied_seats.seats`.
- **Data** — all movie and ticket data lives in MySQL; `tickets_backup.json` and `users.json` are legacy files from an earlier file-based version and are not read at runtime.

## Seating & pricing model

Each hall has its own layout defined in `src/data.ts` (`getHallSeatingLayout`): rows, column count, and aisle gaps. Seat tiers are assigned by row position (`getSeatCategoryAndPrice`):

| Tier | Position | Price (NPR) |
| --- | --- | --- |
| Standard | Front ~40% of rows | 450 |
| Luxury | Middle ~40% of rows | 700 |
| Royal | Back ~20% of rows | 1000 |

The booking voucher adds 13% VAT to the seat subtotal.

## Design system

The UI uses a neo-brutalist / editorial look: heavy black borders, hard offset shadows, `#FFE600` yellow accent on an off-white `#F4F0EA` background, `Space Grotesk` / `Public Sans` / `JetBrains Mono` fonts, and `motion` (Framer Motion) animations. Tailwind CSS v4 is wired through `@tailwindcss/vite`.

## Extension points

- **Payments** — the payment modal currently validates and simulates providers on the client; real gateway integration belongs in `PaymentModal.tsx` plus a server-side verification endpoint before `POST /api/tickets`.
- **Real-time seats** — polling can be replaced with WebSockets/SSE without changing the seat storage model.
- **Images** — movie posters/backdrops are remote URLs; self-host them under `public/` for production reliability.
