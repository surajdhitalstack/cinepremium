import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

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

// --- FIREBASE ADMIN / DB SETUP ---
const configPath = path.join(process.cwd(), "firebase-applet-config.json");
let firebaseConfig: any = null;
if (fs.existsSync(configPath)) {
  try {
    firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch (err) {
    console.error("Failed to parse firebase-applet-config.json:", err);
  }
}

const projectId = firebaseConfig?.projectId || process.env.GOOGLE_CLOUD_PROJECT || "myfirstapplication-1b4f4897";
const databaseId = firebaseConfig?.firestoreDatabaseId || "ai-studio-cinepremiumnepal-98bf12c1-2b51-4ded-85b2-4819f1470737";

let db: any = null;
let useFirestoreFallback = true;

try {
  if (!getApps().length) {
    initializeApp({
      projectId: projectId,
    });
  }
  db = getFirestore(databaseId);
  console.log(`Firebase Admin initialized. Using Database: ${databaseId}`);
  useFirestoreFallback = false;
} catch (error) {
  console.warn("Firebase initialization failed, using local fallback storage.");
  useFirestoreFallback = true;
}

process.on("unhandledRejection", (reason) => {
  // Suppress noisy Firebase credential warnings
  if (String(reason).includes("Could not load the default credentials")) {
    if (!useFirestoreFallback) {
      console.warn("Firebase credentials not found, switching to local fallback.");
      useFirestoreFallback = true;
    }
  } else {
    console.warn("Unhandled rejection:", reason);
  }
});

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

// Local fallback database files
const USERS_DB_PATH = path.join(process.cwd(), "users.json");
const FALLBACK_DB_PATH = path.join(process.cwd(), "tickets_backup.json");
if (!fs.existsSync(USERS_DB_PATH)) {
  fs.writeFileSync(USERS_DB_PATH, JSON.stringify({ users: [] }, null, 2));
}
if (!fs.existsSync(FALLBACK_DB_PATH)) {
  fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify({ tickets: [], occupied_seats: {}, movies: DEFAULT_MOVIES }, null, 2));
} else {
  try {
    const backup = JSON.parse(fs.readFileSync(FALLBACK_DB_PATH, "utf8"));
    if (!Array.isArray(backup.movies) || backup.movies.length === 0) {
      backup.movies = [...DEFAULT_MOVIES];
      fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify(backup, null, 2));
    }
  } catch (e) {
    console.error("Backup repair failed, recreating", e);
    fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify({ tickets: [], occupied_seats: {}, movies: DEFAULT_MOVIES }, null, 2));
  }
}

// Helper to read/write users
function readUsersData() {
  try {
    return JSON.parse(fs.readFileSync(USERS_DB_PATH, "utf8"));
  } catch (e) {
    return { users: [] };
  }
}
function writeUsersData(data: any) {
  try {
    fs.writeFileSync(USERS_DB_PATH, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error("Failed to write users database:", e);
  }
}

// Helper to read fallback data
function readFallbackData() {
  try {
    const data = JSON.parse(fs.readFileSync(FALLBACK_DB_PATH, "utf8"));
    if (!Array.isArray(data.movies) || data.movies.length === 0) data.movies = [...DEFAULT_MOVIES];
    return data;
  } catch (e) {
    return { tickets: [], occupied_seats: {}, movies: [...DEFAULT_MOVIES] };
  }
}

// Helper to write fallback data
function writeFallbackData(data: any) {
  try {
    fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error("Failed to write to local fallback database:", e);
  }
}

// Seed movies into Firestore on startup only if the collection is empty
async function seedMoviesInFirestoreIfEmpty() {
  if (useFirestoreFallback || !db) return;
  try {
    const snapshot = await db.collection("movies").get();
    if (snapshot.empty) {
      console.log("Seeding Firestore 'movies' catalog with default titles...");
      for (const m of DEFAULT_MOVIES) {
        await db.collection("movies").doc(m.id).set(m);
      }
      console.log("Firestore default movies successfully seeded!");
    } else {
      console.log("Firestore 'movies' catalog already populated, skipping seed.");
    }
  } catch (err: any) {
    console.warn("Firestore access restricted or unavailable, using local fallback:", err?.message || err);
    useFirestoreFallback = true;
  }
}
seedMoviesInFirestoreIfEmpty().catch(() => {
  useFirestoreFallback = true;
  console.warn("Firestore seeding skipped, using local fallback storage.");
});

// --- API ENDPOINTS ---

// 1. GET occupied seats
app.get("/api/occupied-seats", async (req, res) => {
  const { hall, movieId, slot } = req.query;
  if (!hall || !movieId || !slot) {
    return res.status(400).json({ error: "Missing required query parameters: hall, movieId, slot" });
  }

  const key = `${hall}_${movieId}_${slot}`.replace(/[\s,\/]+/g, "_");
  const localReleaseData = readFallbackData();
  const releasedLocal = localReleaseData.released_seats?.[key] || [];

  if (!useFirestoreFallback && db) {
    try {
      const docRef = db.collection("occupied_seats").doc(key);
      const docSnap = await docRef.get();
      if (docSnap.exists) {
        const data = docSnap.data();
        const booked = data.seats || [];
        const seats = booked.filter((s: any) => !releasedLocal.includes(s));
        return res.json({ seats });
      } else {
        await docRef.set({ seats: [] });
        return res.json({ seats: [] });
      }
    } catch (err) {
      console.warn("Firestore occupied-seats fetch failed, using local fallback:", err);
      useFirestoreFallback = true;
    }
  }

  const localData = readFallbackData();
  const booked = localData.occupied_seats[key] || [];
  const seats = Array.from(new Set(booked)).filter((s) => !releasedLocal.includes(s));
  return res.json({ seats });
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

  let savedToFirestore = false;
  if (!useFirestoreFallback && db) {
    try {
      await db.collection("tickets").doc(ticketId).set(ticketObj);
      const docRef = db.collection("occupied_seats").doc(key);
      await db.runTransaction(async (transaction: any) => {
        const docSnap = await transaction.get(docRef);
        let existingBooked: string[] = [];
        if (docSnap.exists) {
          existingBooked = docSnap.data().seats || [];
        }
        const updatedBooked = Array.from(new Set([...existingBooked, ...seats]));
        transaction.set(docRef, { seats: updatedBooked }, { merge: true });
      });
      savedToFirestore = true;
      console.log(`Ticket ${ticketId} saved to Firestore successfully.`);
    } catch (err) {
      console.warn("Firestore reservation saving failed, using local fallback:", err);
      useFirestoreFallback = true;
    }
  }

  const localData = readFallbackData();
  localData.tickets.push(ticketObj);
  if (!localData.occupied_seats[key]) {
    localData.occupied_seats[key] = [];
  }
  localData.occupied_seats[key] = Array.from(new Set([...localData.occupied_seats[key], ...seats]));
  writeFallbackData(localData);

  return res.json({
    success: true,
    ticket: ticketObj,
    savedToFirestore,
  });
});

// 3. GET all tickets for a user
app.get("/api/my-tickets", async (req, res) => {
  const { email } = req.query;
  if (!email) {
    return res.status(400).json({ error: "Missing email parameter" });
  }

  if (!useFirestoreFallback && db) {
    try {
      const snapshot = await db.collection("tickets").where("userEmail", "==", email).orderBy("createdAt", "desc").get();
      const tickets: any[] = [];
      snapshot.forEach((doc: any) => {
        tickets.push(doc.data());
      });
      return res.json({ tickets });
    } catch (err) {
      console.warn("Firestore my-tickets fetch failed, using local fallback:", err);
      useFirestoreFallback = true;
    }
  }

  const localData = readFallbackData();
  const tickets = localData.tickets
    .filter((t: any) => t.userEmail === email)
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json({ tickets });
});

// 4. GET all movies
app.get("/api/movies", async (req, res) => {
  if (!useFirestoreFallback && db) {
    try {
      const snapshot = await db.collection("movies").get();
      if (!snapshot.empty) {
        const movies: any[] = [];
        snapshot.forEach((doc: any) => {
          movies.push(doc.data());
        });
        return res.json({ movies });
      }
    } catch (err) {
      console.warn("Firestore fetch movies failed, using local fallback:", err);
      useFirestoreFallback = true;
    }
  }

  const localData = readFallbackData();
  return res.json({ movies: localData.movies || [] });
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

  if (!useFirestoreFallback && db) {
    try {
      await db.collection("movies").doc(generatedId).set(movieObj);
      console.log(`Movie ${title} saved to Firestore.`);
    } catch (err) {
      console.warn("Firestore save movie failed, using local fallback:", err);
      useFirestoreFallback = true;
    }
  }

  const localData = readFallbackData();
  if (!Array.isArray(localData.movies)) localData.movies = [...DEFAULT_MOVIES];
  localData.movies.push(movieObj);
  writeFallbackData(localData);

  return res.json({ success: true, movie: movieObj });
});

// 6. DELETE remove movie
app.delete("/api/movies/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;

  if (!useFirestoreFallback && db) {
    try {
      await db.collection("movies").doc(id).delete();
      console.log(`Movie ${id} deleted from Firestore.`);
    } catch (err) {
      console.warn("Firestore delete movie failed, using local fallback:", err);
      useFirestoreFallback = true;
    }
  }

  const localData = readFallbackData();
  if (!Array.isArray(localData.movies)) localData.movies = [...DEFAULT_MOVIES];
  localData.movies = localData.movies.filter((m: any) => m.id !== id);
  writeFallbackData(localData);

  return res.json({ success: true, message: "Movie deleted successfully" });
});

// 6b. POST reset movies to default 9 titles
app.post("/api/movies/reset", requireAdmin, async (req, res) => {
  if (!useFirestoreFallback && db) {
    try {
      const snapshot = await db.collection("movies").get();
      const batch = db.batch();
      snapshot.docs.forEach((doc: any) => {
        batch.delete(doc.ref);
      });
      await batch.commit();

      for (const m of DEFAULT_MOVIES) {
        await db.collection("movies").doc(m.id).set(m);
      }
    } catch (err) {
      console.warn("Firestore reset movies failed, using local fallback:", err);
      useFirestoreFallback = true;
    }
  }

  const localData = readFallbackData();
  localData.movies = [...DEFAULT_MOVIES];
  writeFallbackData(localData);

  return res.json({ success: true, movies: DEFAULT_MOVIES });
});

// 7. GET all tickets (Administrative Audit Log)
app.get("/api/admin/all-tickets", requireAdmin, async (req, res) => {
  if (!useFirestoreFallback && db) {
    try {
      const snapshot = await db.collection("tickets").get();
      const tickets: any[] = [];
      snapshot.forEach((doc: any) => {
        tickets.push(doc.data());
      });
      const sortedTickets = tickets.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return res.json({ tickets: sortedTickets });
    } catch (err) {
      console.warn("Firestore all-tickets fetch failed, using local fallback:", err);
      useFirestoreFallback = true;
    }
  }

  const localData = readFallbackData();
  const tickets = [...(localData.tickets || [])].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return res.json({ tickets });
});

// 8. POST release specific seats (Administrative seat release)
app.post("/api/admin/release-seats", requireAdmin, async (req, res) => {
  const { hall, movieId, slot, seats } = req.body;
  if (!hall || !movieId || !slot || !Array.isArray(seats) || seats.length === 0) {
    return res.status(400).json({ error: "Missing release parameters (hall, movieId, slot, seats)" });
  }

  const releaseSet = new Set(seats);
  const key = `${hall}_${movieId}_${slot}`.replace(/[\s,\/]+/g, "_");

  // Update occupied seats in local fallback
  const localData = readFallbackData();
  if (localData.occupied_seats[key]) {
    localData.occupied_seats[key] = localData.occupied_seats[key].filter((s: string) => !releaseSet.has(s));
  }
  // Persist released seats so deterministic seeded occupancy stays released
  if (!localData.released_seats) localData.released_seats = {};
  if (!localData.released_seats[key]) localData.released_seats[key] = [];
  localData.released_seats[key] = Array.from(new Set([...localData.released_seats[key], ...seats]));
  // Also strip released seats from associated ticket records
  if (Array.isArray(localData.tickets)) {
    localData.tickets = localData.tickets.map((t: any) => {
      if (t.hall === hall && t.movieId === movieId && t.slot === slot && Array.isArray(t.seats)) {
        const remaining = t.seats.filter((s: string) => !releaseSet.has(s));
        if (remaining.length !== t.seats.length) {
          const released = t.seats.filter((s: string) => releaseSet.has(s));
          return { ...t, seats: remaining, releasedSeats: [...(t.releasedSeats || []), ...released] };
        }
      }
      return t;
    });
  }
  writeFallbackData(localData);

  if (!useFirestoreFallback && db) {
    try {
      const docRef = db.collection("occupied_seats").doc(key);
      const docSnap = await docRef.get();
      let existing: string[] = [];
      if (docSnap.exists) existing = (docSnap.data() as any).seats || [];
      await docRef.set({ seats: existing.filter((s: string) => !releaseSet.has(s)) }, { merge: true });
    } catch (err) {
      console.warn("Firestore release-seats failed, using local fallback:", err);
      useFirestoreFallback = true;
    }
  }

  return res.json({ success: true, released: seats, message: "Seats released successfully" });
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

  // Block attempts to hijack the reserved administrator ID/email
  if (cleanEmail === ADMIN_ID || cleanEmail === ADMIN_EMAIL || cleanEmail.includes("admin")) {
    return res.status(400).json({ error: "The administrator identity is reserved for system executives." });
  }

  // Check Firestore first
  if (!useFirestoreFallback && db) {
    try {
      const existing = await db.collection("users").where("email", "==", cleanEmail).get();
      if (!existing.empty) {
        return res.status(409).json({ error: "Email already registered" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const userObj = { name: name.trim(), email: cleanEmail, password: hashedPassword, createdAt: new Date().toISOString() };
      await db.collection("users").doc(cleanEmail).set(userObj);

      const token = jwt.sign({ email: cleanEmail, name: name.trim() }, JWT_SECRET, { expiresIn: "7d" });
      return res.json({ success: true, user: { name: name.trim(), email: cleanEmail }, token });
    } catch (err) {
      console.warn("Firestore register failed, using local fallback:", err);
      useFirestoreFallback = true;
    }
  }

  // Local fallback
  const localData = readUsersData();
  if (!localData.users) localData.users = [];
  if (localData.users.find((u: any) => u.email === cleanEmail)) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userObj = { name: name.trim(), email: cleanEmail, password: hashedPassword, createdAt: new Date().toISOString() };
  localData.users.push(userObj);
  writeUsersData(localData);

  const token = jwt.sign({ email: cleanEmail, name: name.trim() }, JWT_SECRET, { expiresIn: "7d" });
  return res.json({ success: true, user: { name: name.trim(), email: cleanEmail }, token });
});

// POST /api/auth/login - Login an existing user or the administrator
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const cleanEmail = email.trim().toLowerCase();

  // Administrator login is verified exclusively on the server so credentials
  // never exist in the frontend bundle.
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

  // Check Firestore first
  if (!useFirestoreFallback && db) {
    try {
      const docSnap = await db.collection("users").doc(cleanEmail).get();
      if (docSnap.exists) {
        const userData = docSnap.data();
        const valid = await bcrypt.compare(password, userData.password);
        if (!valid) {
          return res.status(401).json({ error: "Invalid password" });
        }
        const token = jwt.sign({ email: cleanEmail, name: userData.name }, JWT_SECRET, { expiresIn: "7d" });
        return res.json({ success: true, user: { name: userData.name, email: cleanEmail }, token });
      }
    } catch (err) {
      console.warn("Firestore login failed, using local fallback:", err);
      useFirestoreFallback = true;
    }
  }

  // Local fallback
  const localData = readUsersData();
  const users = localData.users || [];
  const user = users.find((u: any) => u.email === cleanEmail);

  if (!user) {
    return res.status(404).json({ error: "User not found. Please register first." });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: "Invalid password" });
  }

  const token = jwt.sign({ email: cleanEmail, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
  return res.json({ success: true, user: { name: user.name, email: cleanEmail }, token });
});

// --- VITE DEV OR PRODUCTION STATICS HANDLER ---
async function startServer() {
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
