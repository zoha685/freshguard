import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    language: { type: String, enum: ["en", "ur"], default: "en" },
    failedLogins: { type: Number, default: 0 },
    lockedUntil: Date,
    usageDay: String,
    usageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
