import mongoose from "mongoose";

const ScanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    item: String,
    aiConfirmed: Boolean,
    itemConfidence: Number,
    status: { type: String, enum: ["Fresh", "Borderline", "Spoiled", "Uncertain"] },
    confidence: Number,
    probabilities: { type: Map, of: Number },
    thumbnail: String,
    note: { type: String, default: "" },
    action: { type: String, enum: ["", "eaten", "cooked", "discarded"], default: "" },
    feedback: { type: String, enum: ["", "correct", "incorrect"], default: "" },
    modelName: String,
  },
  { timestamps: true }
);
ScanSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.Scan || mongoose.model("Scan", ScanSchema);
