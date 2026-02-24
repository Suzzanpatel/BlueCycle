import mongoose from "mongoose";

const pollutionReportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: "" },
    severityLevel: {
      type: String,
      required: true,
      enum: ["Low", "Moderate", "High", "Critical"]
    }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("PollutionReport", pollutionReportSchema);
