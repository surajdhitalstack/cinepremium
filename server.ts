import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

try {
  process.loadEnvFile();
} catch {
  // .env is optional; fall back to environment variables and defaults
}

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "cinepremium-secret-key-2026";

// --- ADMIN CREDENTIALS (server-side only, never shipped to the frontend) ---
const ADMIN_ID = process.env.ADMIN_ID || "admin";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@cinepremium.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "AdminCinePremium2026!";

// Middleware: require a valid admin JWT for protected administrative endpoints
function requireAdmin(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : req.query.token || req.body.token;
  if (!token) {
    return res.status(401).json({ error: "Administrator authentication required." });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    if (!decoded || decoded.isAdmin !== true) {
      return res.status(403).json({ error: "Insufficient administrator privileges." });
    }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired administrator session." });
  }
}

app.use(express.json());

// --- MYSQL SETUP ---
const DB_HOST = process.env.DB_HOST || "localhost";
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD || "";
const DB_NAME = process.env.DB_NAME || "cinepremium";

const pool = mysql.createPool({
  host: DB_HOST,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

async function initDB() {
  const conn = await pool.getConnection();
  console.log(`MySQL connected: ${DB_HOST}/${DB_NAME}`);
  conn.release();
}

// Default list of premium Nepalese and International movies
const DEFAULT_MOVIES = [
  {
    id: "m1",
    title: "The Odyssey",
    genre: "Epic Action • Fantasy • Mythology",
    rating: 9.4,
    duration: 165,
    language: "English (IMAX Laser 70mm / Dolby Atmos)",
    image: "https://image.tmdb.org/t/p/w780/5rhTDKUhPYvpdQIijFIs5VoWsON.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/RMXG8myu1aGlNUsRjtxzmpdMK0.jpg",
    description: "Directed by Christopher Nolan starring Matt Damon, Anne Hathaway, and Tom Holland, adapting Homer's ancient Greek epic as Odysseus embarks on a perilous voyage across mythical realms.",
    gradient: "from-blue-600/30 to-slate-950/90",
    trailer: "Mzw2ttJD2qQ"
  },
  {
    id: "m2",
    title: "MASTERNI",
    genre: "Crime Thriller • Murder Mystery • Social Drama",
    rating: 9.0,
    duration: 135,
    language: "Nepali (2D)",
    image: "https://english.artistkhabar.com/wp-content/uploads/2026/07/10X20.jpg-1.jpeg",
    backdrop: "https://image.tmdb.org/t/p/w1280/1bz0qmZWi1qx48OV9Cvv6wku8mi.jpg",
    description: "A high-tension investigative crime mystery produced by Ayanka Films starring Priyanka Karki, Aaryan Sigdel, and Saroj Khanal uncovering deep institutional secrets in Nepal.",
    gradient: "from-purple-600/30 to-slate-950/90",
    trailer: "N73HSeCWNEY"
  },
  {
    id: "m3",
    title: "Gauthali",
    genre: "Social Drama • Family • Resilience",
    rating: 9.2,
    duration: 120,
    language: "Nepali (2D)",
    image: "https://npcdn.ratopati.com/media/news/gauthali_5z86f1L2Sw.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/7OPeyux2cEmY9fyxwSliGgavzvC.jpg",
    description: "Directed by Kapil Rijal and written by Dr. Bhola Rijal, starring Arun Chhetri, Simran Khadka, and Madan Krishna Shrestha, capturing a young woman's heroic struggle for education and dignity.",
    gradient: "from-amber-600/30 to-slate-950/90",
    trailer: "M_m79wmYX6w"
  },
  {
    id: "m4",
    title: "Spider-Man: Brand New Day",
    genre: "Superhero Action • Sci-Fi • Adventure",
    rating: 9.1,
    duration: 138,
    language: "English (IMAX 3D / Dolby Atmos)",
    image: "https://image.tmdb.org/t/p/w780/bjiS5ipwxb9JFy3XRRN4OAilSeX.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/7iwUUcKURMT7aKfCwMy6YnGtchD.jpg",
    description: "Peter Parker navigates a turbulent fresh chapter defending New York City, confronting sinister underground forces in an action-packed spectacle.",
    gradient: "from-red-600/30 to-slate-950/90",
    trailer: "fbeZ0zKnL5A"
  },
  {
    id: "m5",
    title: "The End of Oak Street",
    genre: "Sci-Fi • Prehistoric Survival • Thriller",
    rating: 8.9,
    duration: 125,
    language: "English (2D / Dolby Atmos)",
    image: "https://image.tmdb.org/t/p/w780/fYXqpgPmHMphSF2W30GbTeJVIa5.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/b9q9VmbXDvJmTziRqkwdEmFdwhr.jpg",
    description: "Directed by David Robert Mitchell starring Anne Hathaway and Ewan McGregor, where an entire 1982 suburban neighborhood is mysteriously transported back into the prehistoric age of dinosaurs.",
    gradient: "from-emerald-600/30 to-slate-950/90",
    trailer: "3oB9AxspVow"
  },
  {
    id: "m6",
    title: "Lajjawati",
    genre: "Social Drama • Romance • Community Struggle",
    rating: 8.8,
    duration: 132,
    language: "Nepali (2D)",
    image: "https://english.artistkhabar.com/wp-content/uploads/2026/06/lajjawoti-poster-1-scaled.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/7KjX6OfWa4URjmEEmxXZjRJdKQi.jpg",
    description: "Written and directed by Raj Bahadur Sane starring Mukun Bhusal and Januka Bishowkarma, telling the heart-rending love story and community struggles of a young woman returning to Nepal.",
    gradient: "from-pink-600/30 to-slate-950/90",
    trailer: "L5sMo9EygmI"
  },
  {
    id: "m7",
    title: "Batwara 1947",
    genre: "Period Epic • Historical Drama • Action",
    rating: 9.0,
    duration: 156,
    language: "Hindi (2D / Dolby Atmos)",
    image: "https://image.tmdb.org/t/p/w780/n66Q78zJcx5lL5HGRZPUpHxcsG6.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/dYK1TgeitMmRU8Bki3Z75QHS195.jpg",
    description: "Directed by Rajkumar Santoshi and produced by Aamir Khan starring Sunny Deol, Preity Zinta, and Shabana Azmi, set against the historic partition with music composed by A.R. Rahman.",
    gradient: "from-yellow-700/30 to-slate-950/90",
    trailer: "oRsAMzfvVGk"
  },
  {
    id: "m8",
    title: "Insidious: Out of the Further",
    genre: "Horror • Supernatural Thriller • Mystery",
    rating: 8.7,
    duration: 115,
    language: "Foreign (IMAX 3D / Dolby Atmos)",
    image: "https://image.tmdb.org/t/p/w780/4tTrW9dXCByS5wt2pXVWb58zNjz.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/hD8y787ciNWQ2bn396YrSsOIzdN.jpg",
    description: "Paranormal investigators and tormented families venture deeper into the terrifying red-door astral realm to confront ancient malevolent spirits lurking beyond The Further.",
    gradient: "from-red-900/40 to-slate-950/90",
    trailer: "jxU8FU3o75A"
  },
  {
    id: "m9",
    title: "Awarapan 2",
    genre: "Action Thriller • Crime • Romance",
    rating: 8.9,
    duration: 140,
    language: "Hindi (2D / Dolby Atmos)",
    image: "https://image.tmdb.org/t/p/w780/lD3J6zTbWkVtPYuSUuuBwpuKMCO.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/pB07wBXAUm9J3l8hjzJ9oj4S084.jpg",
    description: "Emraan Hashmi returns as Shivam Pandit in this intense emotional action thriller directed by Nitin Kakkar, battling ruthless crime syndicates on an uncompromising crusade for redemption.",
    gradient: "from-orange-600/30 to-slate-950/90",
    trailer: "1ya87ENCRj0"
  }
];

// Seed movies into MySQL on startup only if the table is empty
async function seedMoviesIfEmpty() {
  try {
    const [rows]: any[] = await pool.query("SELECT COUNT(*) as count FROM movies");
    if (rows[0].count === 0) {
      console.log("Seeding MySQL 'movies' table with default titles...");
      for (const m of DEFAULT_MOVIES) {
        await pool.query(
          "INSERT INTO movies (id, title, genre, rating, duration, language, image, backdrop, description, gradient, trailer) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [m.id, m.title, m.genre, m.rating, m.duration, m.language, m.image, m.backdrop, m.description, m.gradient, m.trailer]
        );
      }
      console.log("MySQL default movies seeded successfully!");
    } else {
      console.log("MySQL 'movies' table already populated, skipping seed.");
    }
  } catch (err) {
    console.error("Failed to seed movies:", err);
  }
}

// --- API ENDPOINTS ---

// 1. GET occupied seats
app.get("/api/occupied-seats", async (req, res) => {
  const { hall, movieId, slot } = req.query;
  if (!hall || !movieId || !slot) {
    return res.status(400).json({ error: "Missing required query parameters: hall, movieId, slot" });
  }

  const key = `${hall}_${movieId}_${slot}`.replace(/[\s,\/]+/g, "_");

  try {
    const [rows]: any[] = await pool.query("SELECT seats FROM occupied_seats WHERE `key` = ?", [key]);
    if (rows.length > 0 && rows[0].seats) {
      return res.json({ seats: JSON.parse(rows[0].seats) });
    }
    return res.json({ seats: [] });
  } catch (err) {
    console.error("Error fetching occupied seats:", err);
    return res.status(500).json({ error: "Database error" });
  }
});

// 2. POST create ticket
app.post("/api/tickets", async (req, res) => {
  const {
    ticketId,
    movieId,
    movieTitle,
    hall,
    slot,
    seats,
    totalPrice,
    paymentMethod,
    userEmail,
    userName,
  } = req.body;

  if (!ticketId || !movieId || !movieTitle || !hall || !slot || !seats || !totalPrice || !paymentMethod) {
    return res.status(400).json({ error: "Missing required ticket parameters" });
  }

  const ticketObj = {
    ticketId,
    movieId,
    movieTitle,
    hall,
    slot,
    seats,
    totalPrice,
    paymentMethod,
    userEmail: userEmail || "guest",
    userName: userName || "Guest Patron",
    createdAt: new Date().toISOString(),
  };

  const key = `${hall}_${movieId}_${slot}`.replace(/[\s,\/]+/g, "_");

  try {
    // Insert ticket
    await pool.query(
      "INSERT INTO tickets (ticket_id, movie_id, movie_title, hall, slot, seats, total_price, payment_method, user_email, user_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [ticketId, movieId, movieTitle, hall, slot, JSON.stringify(seats), totalPrice, paymentMethod, userEmail || "guest", userName || "Guest Patron"]
    );

    // Update occupied seats
    const [existing]: any[] = await pool.query("SELECT seats FROM occupied_seats WHERE `key` = ?", [key]);
    let booked: string[] = [];
    if (existing.length > 0 && existing[0].seats) {
      booked = JSON.parse(existing[0].seats);
    }
    const updatedBooked = Array.from(new Set([...booked, ...seats]));
    await pool.query(
      "INSERT INTO occupied_seats (`key`, seats) VALUES (?, ?) ON DUPLICATE KEY UPDATE seats = ?",
      [key, JSON.stringify(updatedBooked), JSON.stringify(updatedBooked)]
    );

    console.log(`Ticket ${ticketId} saved to MySQL successfully.`);
    return res.json({ success: true, ticket: ticketObj });
  } catch (err) {
    console.error("Error saving ticket:", err);
    return res.status(500).json({ error: "Database error" });
  }
});

// 3. GET all tickets for a user
app.get("/api/my-tickets", async (req, res) => {
  const { email } = req.query;
  if (!email) {
    return res.status(400).json({ error: "Missing email parameter" });
  }

  try {
    const [rows]: any[] = await pool.query(
      "SELECT * FROM tickets WHERE user_email = ? ORDER BY created_at DESC",
      [email]
    );
    const tickets = rows.map((row: any) => ({
      ticketId: row.ticket_id,
      movieId: row.movie_id,
      movieTitle: row.movie_title,
      hall: row.hall,
      slot: row.slot,
      seats: JSON.parse(row.seats || "[]"),
      totalPrice: row.total_price,
      paymentMethod: row.payment_method,
      userEmail: row.user_email,
      userName: row.user_name,
      createdAt: row.created_at,
    }));
    return res.json({ tickets });
  } catch (err) {
    console.error("Error fetching user tickets:", err);
    return res.status(500).json({ error: "Database error" });
  }
});

// 4. GET all movies
app.get("/api/movies", async (_req, res) => {
  try {
    const [rows]: any[] = await pool.query("SELECT * FROM movies");
    const movies = rows.map((row: any) => ({
      id: row.id,
      title: row.title,
      genre: row.genre,
      rating: row.rating,
      duration: row.duration,
      language: row.language,
      image: row.image,
      backdrop: row.backdrop,
      description: row.description,
      gradient: row.gradient,
      trailer: row.trailer,
    }));
    return res.json({ movies });
  } catch (err) {
    console.error("Error fetching movies:", err);
    return res.status(500).json({ error: "Database error" });
  }
});

// 5. POST add movie
app.post("/api/movies", requireAdmin, async (req, res) => {
  const { title, genre, rating, duration, language, image, description, gradient } = req.body;
  if (!title || !genre || !duration || !image || !description) {
    return res.status(400).json({ error: "Missing required fields to insert movie" });
  }

  const generatedId = "m-" + Date.now();
  const movieObj = {
    id: generatedId,
    title: title.trim(),
    genre: genre.trim(),
    rating: Number(rating) || 8.0,
    duration: Number(duration) || 120,
    language: (language || "Nepali (2D)").trim(),
    image: image.trim(),
    description: description.trim(),
    gradient: gradient || "from-amber-600/30 to-slate-950/90"
  };

  try {
    await pool.query(
      "INSERT INTO movies (id, title, genre, rating, duration, language, image, description, gradient) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [generatedId, movieObj.title, movieObj.genre, movieObj.rating, movieObj.duration, movieObj.language, movieObj.image, movieObj.description, movieObj.gradient]
    );
    console.log(`Movie ${title} saved to MySQL.`);
    return res.json({ success: true, movie: movieObj });
  } catch (err) {
    console.error("Error adding movie:", err);
    return res.status(500).json({ error: "Database error" });
  }
});

// 6. DELETE remove movie
app.delete("/api/movies/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM movies WHERE id = ?", [id]);
    console.log(`Movie ${id} deleted from MySQL.`);
    return res.json({ success: true, message: "Movie deleted successfully" });
  } catch (err) {
    console.error("Error deleting movie:", err);
    return res.status(500).json({ error: "Database error" });
  }
});

// 6b. POST reset movies to default 9 titles
app.post("/api/movies/reset", requireAdmin, async (_req, res) => {
  try {
    await pool.query("DELETE FROM movies");
    for (const m of DEFAULT_MOVIES) {
      await pool.query(
        "INSERT INTO movies (id, title, genre, rating, duration, language, image, backdrop, description, gradient, trailer) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [m.id, m.title, m.genre, m.rating, m.duration, m.language, m.image, m.backdrop, m.description, m.gradient, m.trailer]
      );
    }
    return res.json({ success: true, movies: DEFAULT_MOVIES });
  } catch (err) {
    console.error("Error resetting movies:", err);
    return res.status(500).json({ error: "Database error" });
  }
});

// 7. GET all tickets (Administrative Audit Log)
app.get("/api/admin/all-tickets", requireAdmin, async (_req, res) => {
  try {
    const [rows]: any[] = await pool.query("SELECT * FROM tickets ORDER BY created_at DESC");
    const tickets = rows.map((row: any) => ({
      ticketId: row.ticket_id,
      movieId: row.movie_id,
      movieTitle: row.movie_title,
      hall: row.hall,
      slot: row.slot,
      seats: JSON.parse(row.seats || "[]"),
      totalPrice: row.total_price,
      paymentMethod: row.payment_method,
      userEmail: row.user_email,
      userName: row.user_name,
      createdAt: row.created_at,
    }));
    return res.json({ tickets });
  } catch (err) {
    console.error("Error fetching all tickets:", err);
    return res.status(500).json({ error: "Database error" });
  }
});

// 8. POST release specific seats (Administrative seat release)
app.post("/api/admin/release-seats", requireAdmin, async (req, res) => {
  const { hall, movieId, slot, seats } = req.body;
  if (!hall || !movieId || !slot || !Array.isArray(seats) || seats.length === 0) {
    return res.status(400).json({ error: "Missing release parameters (hall, movieId, slot, seats)" });
  }

  const releaseSet = new Set(seats);
  const key = `${hall}_${movieId}_${slot}`.replace(/[\s,\/]+/g, "_");

  try {
    // Get current occupied seats
    const [existing]: any[] = await pool.query("SELECT seats FROM occupied_seats WHERE `key` = ?", [key]);
    if (existing.length > 0 && existing[0].seats) {
      let booked: string[] = JSON.parse(existing[0].seats);
      booked = booked.filter((s: string) => !releaseSet.has(s));
      await pool.query("UPDATE occupied_seats SET seats = ? WHERE `key` = ?", [JSON.stringify(booked), key]);
    }

    // Update tickets to remove released seats
    const [tickets]: any[] = await pool.query(
      "SELECT ticket_id, seats FROM tickets WHERE hall = ? AND movie_id = ? AND slot = ?",
      [hall, movieId, slot]
    );
    for (const ticket of tickets) {
      const ticketSeats: string[] = JSON.parse(ticket.seats || "[]");
      const remaining = ticketSeats.filter((s: string) => !releaseSet.has(s));
      if (remaining.length !== ticketSeats.length) {
        await pool.query("UPDATE tickets SET seats = ? WHERE ticket_id = ?", [JSON.stringify(remaining), ticket.ticket_id]);
      }
    }

    return res.json({ success: true, released: seats, message: "Seats released successfully" });
  } catch (err) {
    console.error("Error releasing seats:", err);
    return res.status(500).json({ error: "Database error" });
  }
});

// --- AUTH ENDPOINTS ---

// POST /api/auth/register - Register a new user
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required" });
  }

  if (!email.includes("@")) {
    return res.status(400).json({ error: "Invalid email address" });
  }

  const cleanEmail = email.trim().toLowerCase();

  if (cleanEmail === ADMIN_ID || cleanEmail === ADMIN_EMAIL || cleanEmail.includes("admin")) {
    return res.status(400).json({ error: "The administrator identity is reserved for system executives." });
  }

  try {
    const [existing]: any[] = await pool.query("SELECT email FROM users WHERE email = ?", [cleanEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (email, name, password) VALUES (?, ?, ?)",
      [cleanEmail, name.trim(), hashedPassword]
    );

    const token = jwt.sign({ email: cleanEmail, name: name.trim() }, JWT_SECRET, { expiresIn: "7d" });
    return res.json({ success: true, user: { name: name.trim(), email: cleanEmail }, token });
  } catch (err) {
    console.error("Error registering user:", err);
    return res.status(500).json({ error: "Database error" });
  }
});

// POST /api/auth/login - Login an existing user or the administrator
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const cleanEmail = email.trim().toLowerCase();

  // Administrator login
  const isAdminAttempt = cleanEmail === ADMIN_ID || cleanEmail === ADMIN_EMAIL;
  if (isAdminAttempt) {
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: "Invalid administrator credentials." });
    }
    const token = jwt.sign(
      { email: ADMIN_EMAIL, name: "Administrator", isAdmin: true },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
    return res.json({
      success: true,
      user: { name: "Administrator", email: ADMIN_EMAIL, isAdmin: true },
      token,
    });
  }

  try {
    const [rows]: any[] = await pool.query("SELECT * FROM users WHERE email = ?", [cleanEmail]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found. Please register first." });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid password" });
    }

    const token = jwt.sign({ email: cleanEmail, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
    return res.json({ success: true, user: { name: user.name, email: cleanEmail }, token });
  } catch (err) {
    console.error("Error logging in:", err);
    return res.status(500).json({ error: "Database error" });
  }
});

// --- VITE DEV OR PRODUCTION STATICS HANDLER ---
async function startServer() {
  await initDB();
  await seedMoviesIfEmpty();

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
