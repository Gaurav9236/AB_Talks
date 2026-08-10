// models/User.js — Mongoose user schema with multi-track support.
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    handle: { type: String, required: true, unique: true },
    college: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 200 },
    trackId: { type: String, default: "webdev" },
    trackIds: { type: [String], default: ["webdev"] },
    activeTrackId: { type: String, default: "webdev" },
    githubUrl: { type: String, default: "" },
    linkedinUrl: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
    startedAt: { type: Date, default: Date.now },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    reminderEnabled: { type: Boolean, default: false },
    reminderTime: { type: String, default: "21:00" },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (entered) {
  return bcrypt.compare(entered, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
