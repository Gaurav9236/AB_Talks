// server.js — validate environment, connect MongoDB, then start HTTP server.
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config();

import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT || 5000;
const useMockDb = process.env.USE_MOCK_DB === "true";

function validateEnv() {
  const missing = [];
  if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
    missing.push("JWT_SECRET");
  }
  if (!useMockDb && (!process.env.MONGO_URI || !process.env.MONGO_URI.trim())) {
    missing.push("MONGO_URI");
  }
  if (missing.length > 0) {
    console.error(`❌ Missing required environment variable(s) in backend/.env: ${missing.join(", ")}`);
    console.error("   → Copy backend/.env.example to backend/.env and fill in the required values.");
    process.exit(1);
  }
}

async function start() {
  validateEnv();

  try {
    await connectDB();
  } catch {
    console.error("❌ Exiting because MongoDB is unavailable. Set USE_MOCK_DB=true only if you intentionally want in-memory fallback.");
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT} (env: ${process.env.NODE_ENV || "development"})`);
  });
}

start();
