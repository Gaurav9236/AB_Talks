// middleware/errorMiddleware.js — 404 + centralized error handler.
export function notFound(req, res, next) {
  res.status(404).json({ error: `Not found - ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  console.error("[error]", err.message);
  res.status(status).json({
    error: err.message || "Server error",
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
}
