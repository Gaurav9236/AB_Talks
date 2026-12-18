// middleware/authMiddleware.js — JWT cookie / Bearer auth backed by MongoDB.
import jwt from "jsonwebtoken";
import User from "../models/User.js";

function extractToken(req) {
  let token = req.cookies?.token;
  if (!token && req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }
  return token || null;
}

export async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: "Not authorized. Please log in." });
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: "Server auth misconfigured (JWT_SECRET missing)." });
    }
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ error: "Not authorized. User no longer exists." });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ error: "Not authorized. Invalid or expired session." });
  }
}

export async function optionalProtect(req, res, next) {
  try {
    const token = extractToken(req);
    if (token && process.env.JWT_SECRET) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      if (user) {
        req.user = user;
        return next();
      }
    }
  } catch {
    // treat invalid optional token as unauthenticated guest
  }
  req.user = null;
  return next();
}
