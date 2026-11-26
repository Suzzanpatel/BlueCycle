import mongoose from "mongoose";

const cleanupEventSchema = new mongoose.Schema(
  {
    eventName: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    organizer: { type: String, required: true, trim: true },
    contributionKg: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("CleanupEvent", cleanupEventSchema);
