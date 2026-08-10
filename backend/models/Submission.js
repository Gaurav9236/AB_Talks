// models/Submission.js — one proof-of-work per user per day.
import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    day: { type: Number, required: true, min: 1, max: 60 },
    githubUrl: { type: String, required: true },
    linkedinUrl: { type: String, required: true },
  },
  { timestamps: true }
);

submissionSchema.index({ user: 1, day: 1 }, { unique: true });

const Submission = mongoose.model("Submission", submissionSchema);
export default Submission;
