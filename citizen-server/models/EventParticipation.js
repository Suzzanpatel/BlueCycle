import mongoose from "mongoose";

const eventParticipationSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "CleanupEvent", required: true },
    joinedAt: { type: Date, default: Date.now }
  },
  { timestamps: true, versionKey: false }
);

eventParticipationSchema.index({ eventId: 1 }, { unique: true });

export default mongoose.model("EventParticipation", eventParticipationSchema);
