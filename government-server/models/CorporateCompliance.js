import mongoose from "mongoose";

const corporateComplianceSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    plasticUsageKg: { type: Number, required: true, min: 0 },
    complianceStatus: { type: String, required: true, enum: ["Compliant", "Non-Compliant"] },
    esgScore: { type: Number, required: true, min: 0, max: 100 }
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model("CorporateCompliance", corporateComplianceSchema);
