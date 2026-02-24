import mongoose from "mongoose";

const plasticEntrySchema = new mongoose.Schema(
  {
    plasticType: {
      type: String,
      required: true,
      enum: ["PET", "HDPE", "LDPE", "PP", "PVC", "Other"]
    },
    quantityKg: { type: Number, required: true, min: 0 },
    source: { type: String, required: true, trim: true },
    date: { type: Date, required: true }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("PlasticEntry", plasticEntrySchema);
