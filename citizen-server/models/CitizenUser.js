import mongoose from "mongoose";

const citizenUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    phone: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    profilePicture: { type: String, default: "" }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("CitizenUser", citizenUserSchema);
