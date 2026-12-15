// utils/generateToken.js — sign a JWT and set it as an httpOnly cookie.
import jwt from "jsonwebtoken";

export function generateToken(res, userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }
  const token = jwt.sign({ id: userId }, secret, {
    expiresIn: "30d",
  });
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("token", token, {
    httpOnly: true,
    // cross-origin (Render backend + Vercel/Render frontend) requires sameSite none + secure
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
  return token;
}
