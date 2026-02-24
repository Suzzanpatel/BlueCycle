import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    role: { type: String, required: true, enum: ["Corporate", "NGO", "Citizen", "Government", "Admin"] },
    status: { type: String, required: true, enum: ["active", "inactive"], default: "active" }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("User", userSchema);
