import mongoose from "mongoose";

const daySchema = new mongoose.Schema({
  day: { type: Number, required: true },
  title: { type: String, required: true },
  brief: { type: String, default: "" },
  goal: { type: String, default: "" },
  completed: { type: Boolean, default: false },
});

const plannerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, maxlength: 80 },
  description: { type: String, default: "" },
  trackId: { type: String, default: "webdev" },
  days: { type: [daySchema], default: [] },
}, { timestamps: true });

plannerSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Planner", plannerSchema);
