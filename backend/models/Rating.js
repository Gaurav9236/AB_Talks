import mongoose from "mongoose";
const ratingSchema = new mongoose.Schema({
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  toUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  stars: { type: Number, required: true, min: 1, max: 5 },
}, { timestamps: true });
ratingSchema.index({ fromUser: 1, toUser: 1 }, { unique: true });
export default mongoose.model("Rating", ratingSchema);
