import mongoose, { Schema } from "mongoose";

const QuestionSchema = new Schema({
  csvId:      { type: String, unique: true },
  section:    { type: String, index: true },
  difficulty: { type: String, index: true },
  topic:      { type: String, index: true },
  question:   { type: String, required: true },
  options:    [String],
  answer:     String,
  answerIdx:  Number,
  usageCount: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.models.Question || mongoose.model("Question", QuestionSchema);
