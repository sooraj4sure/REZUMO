import mongoose, { Schema } from "mongoose";

const RecommendationSchema = new Schema({
  userId:   { type: Schema.Types.ObjectId, ref: "User", index: true },
  resumeId: { type: Schema.Types.ObjectId, ref: "Resume" },
  topJobs: [{
    jobId: String, title: String, company: String,
    location: String, workType: String,
    salaryMin: Number, salaryMax: Number, matchScore: Number,
    skillGap: { present: [String], missing: [String] },
  }],
  generatedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.models.Recommendation || mongoose.model("Recommendation", RecommendationSchema);
