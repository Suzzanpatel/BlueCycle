import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    reportDate: { type: Date, required: true },
    downloadUrl: { type: String, required: true, trim: true }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("Report", reportSchema);
