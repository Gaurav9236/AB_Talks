// config/db.js — MongoDB connection via Mongoose.
import mongoose from "mongoose";

function redactMongoUri(uri) {
  return uri.replace(/\/\/([^:@]+):([^@]+)@/, "//$1:***@");
}

export async function connectDB(uri = (process.env.MONGO_URI || "").trim()) {
  if (!uri) {
    throw new Error(
      "MONGO_URI is missing in backend/.env. Set a local MongoDB URI (mongodb://127.0.0.1:27017/abtalks) or MongoDB Atlas URI."
    );
  }

  if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
    throw new Error(
      `MONGO_URI has invalid protocol (${redactMongoUri(uri)}). It must start with "mongodb://" or "mongodb+srv://".`
    );
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`✅ MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
    return conn;
  } catch (err) {
    console.error(`❌ MongoDB connection failed for ${redactMongoUri(uri)}: ${err.message}`);
    console.error("   → If using local MongoDB, ensure mongod service is running on 127.0.0.1:27017.");
    console.error("   → If using MongoDB Atlas, verify your cluster URI, username/password, and Network Access IP allowlist.");
    throw err;
  }
}
