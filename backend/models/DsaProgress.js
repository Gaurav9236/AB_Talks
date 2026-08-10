import mongoose from "mongoose";
const dsaProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  questionDay: { type: Number, required: true },
  trackId: { type: String, default: "dsa" }, // which domain's challenge
  completed: { type: Boolean, default: true },
  code: { type: String, default: "" },
  language: { type: String, default: "javascript" },
}, { timestamps: true });
dsaProgressSchema.index({ user: 1, questionDay: 1, trackId: 1 }, { unique: true });
export default mongoose.model("DsaProgress", dsaProgressSchema);
