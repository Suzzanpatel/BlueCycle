import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    projectName: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    cleanupDate: { type: Date, required: true },
    plasticRemovalGoalKg: { type: Number, required: true, min: 0 },
    requiredVolunteers: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      required: true,
      enum: ["active", "completed", "planning"],
      default: "active"
    },
    funded: { type: Boolean, default: false },
    plasticCollectedKg: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("Project", projectSchema);
