import { describe, it, expect } from "vitest";
import { parseEnv } from "../config/env.js";

describe("env validation schema", () => {
  it("accepts a valid development configuration", () => {
    const res = parseEnv({
      NODE_ENV: "development",
      PORT: "5055",
      MONGO_URI: "mongodb://127.0.0.1:27017/CodeSphere",
      JWT_SECRET: "super-secret-key-at-least-16-chars",
      CLIENT_URL: "http://localhost:5173",
    });
    expect(res.success).toBe(true);
    expect(res.data.PORT).toBe(5055);
    expect(res.data.JUDGE_PROVIDER).toBe("sandbox");
  });

  it("rejects missing MONGO_URI and short JWT_SECRET", () => {
    const res = parseEnv({
      PORT: "5055",
      MONGO_URI: "",
      JWT_SECRET: "short",
    });
    expect(res.success).toBe(false);
    const fields = res.error.issues.map((i) => i.path[0]);
    expect(fields).toContain("MONGO_URI");
    expect(fields).toContain("JWT_SECRET");
  });

  it("rejects invalid MONGO_URI protocol", () => {
    const res = parseEnv({
      MONGO_URI: "postgres://localhost:5432/db",
      JWT_SECRET: "super-secret-key-at-least-16-chars",
    });
    expect(res.success).toBe(false);
  });
});
