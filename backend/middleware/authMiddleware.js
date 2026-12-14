const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");

const protect = asyncHandler(async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      const token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password");
      if (!req.user) {
        throw new Error("user not found");
      }
      return next();
    } catch (error) {
      res.status(401);
      throw new Error("Not authorized, token failed");
    }
  }

  res.status(401);
  throw new Error("Not authorized, no token");
});

// Only emails listed in ADMIN_EMAILS (backend env) can pass.
const admin = (req, res, next) => {
  const allowed = String(process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (req.user && allowed.includes(String(req.user.email).toLowerCase())) {
    return next();
  }
  res.status(403);
  next(new Error("Admin access only"));
};

function safeEqual(a, b) {
  const first = Buffer.from(String(a));
  const second = Buffer.from(String(b));
  return first.length === second.length && crypto.timingSafeEqual(first, second);
}

// Sync can be started by an admin, or by a scheduler that sends the secret
// header (x-sync-secret) matching SYNC_SECRET.
const syncAccess = (req, res, next) => {
  const secret = process.env.SYNC_SECRET;
  const sent = req.headers["x-sync-secret"];

  if (secret && secret.length >= 16 && sent && safeEqual(sent, secret)) {
    return next();
  }

  return protect(req, res, (err) => {
    if (err) return next(err);
    return admin(req, res, next);
  });
};

module.exports = { protect, admin, syncAccess };