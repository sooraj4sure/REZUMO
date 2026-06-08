import mongoose, { Schema } from "mongoose";

const ReportSchema = new Schema({
  userId:      { type: Schema.Types.ObjectId, ref: "User", index: true },
  type:        { type: String, enum: ["resume","interview","career","learning"] },
  sourceId:    Schema.Types.ObjectId,
  fileName:    String, fileUrl: String, emailedTo: String,
  generatedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.models.Report || mongoose.model("Report", ReportSchema);
