import mongoose from "mongoose";
const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  fileName: { type: String, required: true },
  fileSize: { type: Number, default: 0 },
  fileType: { type: String, default: "" },
  content: { type: String, default: "" },
  atsScore: { type: Number, default: 0 },
  atsDetails: { type: String, default: "{}" },
}, { timestamps: true });
export default mongoose.model("Resume", resumeSchema);
