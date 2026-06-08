import mongoose, { Schema } from "mongoose";

const AssessmentSchema = new Schema({
  userId:       { type: Schema.Types.ObjectId, ref: "User", index: true },
  resumeId:     { type: Schema.Types.ObjectId, ref: "Resume" },
  questions:    [{ type: Schema.Types.ObjectId, ref: "Question" }],
  sections:     [String],
  totalQ:       Number,
  timeLimitSec: Number,
  timeTakenSec: Number,
  status:       { type: String, enum: ["pending","in-progress","submitted","evaluated"], default: "pending" },
  startedAt:    Date,
  submittedAt:  Date,
  answers:      { type: Map, of: Number, default: {} },
}, { timestamps: true });

export default mongoose.models.Assessment || mongoose.model("Assessment", AssessmentSchema);
