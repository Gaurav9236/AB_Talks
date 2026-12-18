// config/env.js — Strict environment variable validation with Zod.
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5055),
  HOST: z.string().trim().min(1).default("0.0.0.0"),
  MONGO_URI: z
    .string()
    .trim()
    .min(1, "MONGO_URI is required")
    .refine((v) => /^mongodb(\+srv)?:\/\//.test(v), {
      message: 'MONGO_URI must start with "mongodb://" or "mongodb+srv://"',
    }),
  JWT_SECRET: z
    .string()
    .trim()
    .min(16, "JWT_SECRET must be at least 16 characters long"),
  CLIENT_URL: z.string().trim().default("http://localhost:5173"),
  GROQ_API_KEY: z.string().trim().optional().default(""),
  JUDGE_PROVIDER: z.enum(["sandbox", "judge0", "piston"]).default("sandbox"),
});

export function parseEnv(rawEnv = process.env) {
  return envSchema.safeParse(rawEnv);
}

export function validateEnv(rawEnv = process.env) {
  const result = parseEnv(rawEnv);
  if (!result.success) {
    console.error("❌ Invalid environment configuration in backend/.env:");
    for (const issue of result.error.issues) {
      const key = issue.path.join(".") || "ENV";
      console.error(`   • ${key}: ${issue.message}`);
    }
    console.error("   → Copy backend/.env.example to backend/.env and set valid values.");
    process.exit(1);
  }
  return result.data;
}
