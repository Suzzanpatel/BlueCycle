import mongoose from "mongoose";

const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    threshold: { type: Number, required: true, min: 0 }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("Achievement", achievementSchema);
