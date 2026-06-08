import connectDB from "./db";
import mongoose, { Schema } from "mongoose";

const AuditSchema = new Schema({
  adminId: { type: Schema.Types.ObjectId, ref: "User" },
  action: String,
  target: String,
  meta: Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now },
});

const AuditLog = mongoose.models.AuditLog || mongoose.model("AuditLog", AuditSchema);

export async function logAudit(entry: { adminId: string; action: string; target: string; meta?: any }) {
  await connectDB();
  await AuditLog.create(entry);
}
