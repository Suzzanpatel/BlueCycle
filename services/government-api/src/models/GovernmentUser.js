import mongoose from "mongoose";

const governmentUserSchema = new mongoose.Schema(
  {
    agencyName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    department: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("GovernmentUser", governmentUserSchema);
