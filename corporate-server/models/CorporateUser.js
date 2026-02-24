import mongoose from "mongoose";

const corporateUserSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    industry: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    plasticReductionGoalKg: { type: Number, required: true, min: 0 }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("CorporateUser", corporateUserSchema);
