import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
    internshipId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Internship" },
    score: { type: Number, default: 0 },
    matchedSkills: [String],
    missingSkills: [String],
    reason: { type: String, default: "" }
  },
  { timestamps: true }
);

matchSchema.index({ userId: 1, internshipId: 1 }, { unique: true });

export const Match = mongoose.model("Match", matchSchema);
