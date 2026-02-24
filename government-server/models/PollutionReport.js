import mongoose from "mongoose";

const pollutionReportSchema = new mongoose.Schema(
  {
    region: { type: String, required: true, trim: true },
    locationName: { type: String, required: true, trim: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    severity: { type: String, required: true, enum: ["Low", "Moderate", "High", "Critical"] },
    level: { type: Number, required: true, min: 0 },
    summary: { type: String, required: true, trim: true },
    reportedAt: { type: Date, required: true }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("PollutionReport", pollutionReportSchema);
