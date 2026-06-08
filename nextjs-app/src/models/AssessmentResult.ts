import mongoose, { Schema } from "mongoose";

// Clear cached model to force schema refresh
if (mongoose.models.AssessmentResult) {
  delete mongoose.models.AssessmentResult;
}

const ResourceSchema = new Schema(
  { title: String, url: String, type: String },
  { _id: false },
);
const LearningPathSchema = new Schema(
  { skill: String, resources: [ResourceSchema] },
  { _id: false },
);

const AssessmentResultSchema = new Schema(
  {
    assessmentId: {
      type: Schema.Types.ObjectId,
      ref: "Assessment",
      index: true,
    },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    resumeId: { type: Schema.Types.ObjectId, ref: "Resume" },
    totalQ: Number,
    correct: Number,
    wrong: Number,
    skipped: Number,
    score: Number,
    percentage: Number,
    accuracy: Number,
    timeTakenSec: Number,
    avgTimePerQ: Number,
    grade: String,
    sectionScores: {
      type: Map,
      of: new Schema(
        { correct: Number, total: Number, pct: Number, level: String },
        { _id: false },
      ),
    },
    questionResults: [
      {
        questionId: Schema.Types.ObjectId,
        section: String,
        difficulty: String,
        chosen: Number,
        correctIdx: Number,
        isCorrect: Boolean,
        _id: false,
      },
    ],
    strongSkills: [String],
    weakSkills: [String],
    learningPaths: [LearningPathSchema],
  },
  { timestamps: true },
);

export default mongoose.model("AssessmentResult", AssessmentResultSchema);
