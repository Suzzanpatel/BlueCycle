import mongoose from "mongoose";

const ngoUserSchema = new mongoose.Schema(
  {
    ngoName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("NGOUser", ngoUserSchema);
