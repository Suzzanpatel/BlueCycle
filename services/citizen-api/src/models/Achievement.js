import mongoose from "mongoose";

/**
 * A badge a citizen earns once `metric` reaches `threshold`.
 *   reports   – number of pollution reports submitted
 *   events    – number of cleanup events joined
 *   plasticKg – kg of plastic contributed through joined events
 */
const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    metric: { type: String, enum: ["reports", "events", "plasticKg"], default: "reports" },
    threshold: { type: Number, required: true, min: 0 }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("Achievement", achievementSchema);
