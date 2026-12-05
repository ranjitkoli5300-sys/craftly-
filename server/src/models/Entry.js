import mongoose from "mongoose";

const entrySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  trader: { type: String, required: true, trim: true },
  lot: { type: String, required: true, trim: true },
  workIn: { type: Number, required: true, min: 0 },
  workOut: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ["In progress", "Completed", "Pending"],
    default: "In progress"
  },
  date: { type: String, default: "7 Dec, now" }
  ,dateKey: { type: String, default: "2026-12-07" }
}, { timestamps: true });

entrySchema.index({ trader: 1, lot: 1 }, { unique: true });

export default mongoose.model("Entry", entrySchema);
