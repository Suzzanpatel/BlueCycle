import mongoose from "mongoose";

const platformStatsSchema = new mongoose.Schema(
  {
    month: { type: String, required: true, trim: true },
    userGrowthCount: { type: Number, required: true, min: 0 },
    cleanupTrendValue: { type: Number, required: true, min: 0 },
    pollutionTrendValue: { type: Number, required: true, min: 0 }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("PlatformStats", platformStatsSchema);
