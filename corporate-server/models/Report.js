import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    period: { type: String, required: true, trim: true },
    esgScore: { type: Number, required: true, min: 0, max: 100 },
    plasticReducedKg: { type: Number, required: true, min: 0 },
    downloadUrl: { type: String, required: true, trim: true }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("Report", reportSchema);
