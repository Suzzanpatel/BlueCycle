import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    projectName: { type: String, required: true, trim: true },
    ngoName: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    status: { type: String, required: true, enum: ["planning", "active", "completed"] },
    plasticCleanupGoalKg: { type: Number, required: true, min: 0 }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("Project", projectSchema);
