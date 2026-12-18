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
import { validateEnv } from "./config/env.js";

async function start() {
  const env = validateEnv(process.env);

  try {
    await connectDB(env.MONGO_URI);
  } catch {
    console.error("❌ Exiting because MongoDB is unavailable.");
    process.exit(1);
  }

  const server = app.listen(env.PORT, env.HOST, () => {
    console.log(`API running on http://${env.HOST}:${env.PORT} (env: ${env.NODE_ENV})`);
    console.log(`Health check: http://127.0.0.1:${env.PORT}/api/health`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`❌ Port ${env.PORT} is already in use by another process. Update PORT in backend/.env.`);
    } else {
      console.error(`❌ Server error: ${err.message}`);
    }
    process.exit(1);
  });
}

start();
