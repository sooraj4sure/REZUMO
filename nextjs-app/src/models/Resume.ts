import mongoose, { Schema, Document } from "mongoose";

export interface IResume extends Document {
  userId: mongoose.Types.ObjectId; fileUrl: string; fileName: string;
  fileType: string; parsedData: any; atsScore: number; atsFeedback: any; status: string;
}

const ResumeSchema = new Schema<IResume>({
  userId:   { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  fileUrl:  { type: String, required: true },
  fileName: { type: String, required: true },
  fileType: { type: String, required: true },
  parsedData:  { type: Schema.Types.Mixed, default: {} },
  atsScore:    { type: Number, default: 0 },
  atsFeedback: {
    total: Number, breakdown: Schema.Types.Mixed,
    tips: [String], missing_skills: [String], grade: String,
  },
  status: { type: String, enum: ["pending","parsed","scored","error"], default: "pending" },
}, { timestamps: true });

export default mongoose.models.Resume || mongoose.model<IResume>("Resume", ResumeSchema);
