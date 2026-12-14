const express = require("express");
const dotenv = require("dotenv");
dotenv.config();

const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const cron = require("node-cron");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const syncEvents = require("./services/syncEvents");

const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const userRoutes = require("./routes/userRoutes");
const newsletterRoutes = require("./routes/newsletterRoutes");
const statsRoutes = require("./routes/statsRoutes");

const isProd = process.env.NODE_ENV === "production";

if (isProd) {
  const secret = process.env.JWT_SECRET || "";
  if (secret.length < 32 || secret.includes("your-secret")) {
    console.error("JWT_SECRET is missing or too weak. Set a long random value before deploying.");
    process.exit(1);
  }
}

connectDB();

const app = express();
app.set("trust proxy", 1);
app.use(helmet());

const allowedOrigins = String(process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // no origin = server to server calls (health checks, GitHub Actions)
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json({ limit: "20kb" }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please slow down" },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts, try again in a few minutes" },
});

app.use("/api", apiLimiter);

// Reject non-string email or password (blocks NoSQL injection like {"$gt": ""})
app.use("/api/auth", authLimiter, (req, res, next) => {
  const { email, password } = req.body || {};
  const bad =
    (email !== undefined && typeof email !== "string") ||
    (password !== undefined && typeof password !== "string");
  if (bad) return res.status(400).json({ message: "Invalid input" });
  next();
});

app.get("/", (req, res) => {
  res.json({ status: "CampusVerse API is running" });
});
app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/users", userRoutes);
app.use("/api/newsletter", newsletterRoutes);
app.use("/api/stats", statsRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("Server running on port " + PORT);

  // Locally the server syncs by itself. In production a free server sleeps,
  // so the sync is started from outside (GitHub Actions) instead.
  if (!isProd) {
    setTimeout(() => {
      syncEvents().catch((err) => console.error("[sync] Initial sync failed: " + err.message));
    }, 3000);

    cron.schedule("0 */6 * * *", () => {
      syncEvents().catch((err) => console.error("[sync] Scheduled sync failed: " + err.message));
    });
  }
});