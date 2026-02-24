import mongoose from "mongoose";

const volunteerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    assignedProject: { type: mongoose.Schema.Types.ObjectId, ref: "Project", default: null },
    participationStatus: {
      type: String,
      required: true,
      enum: ["active", "pending", "inactive"],
      default: "pending"
    }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("Volunteer", volunteerSchema);
