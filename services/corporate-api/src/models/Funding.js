import mongoose from "mongoose";

/** A corporate sponsorship pledged to a cleanup project. */
const fundingSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    amountUsd: { type: Number, required: true, min: 1 }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("Funding", fundingSchema);
