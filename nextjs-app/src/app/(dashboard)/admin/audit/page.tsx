import connectDB from "@/lib/db";
import mongoose, { Schema } from "mongoose";
import { Card, CardTitle } from "@/components/ui/Card";

const AuditSchema = new Schema({ adminId: Schema.Types.ObjectId, action: String, target: String, meta: Schema.Types.Mixed, createdAt: { type: Date, default: Date.now } });
const AuditLog = mongoose.models.AuditLog || mongoose.model("AuditLog", AuditSchema);

export default async function AuditPage() {
  await connectDB();
  const logs = await AuditLog.find({}).sort({ createdAt: -1 }).limit(100).lean();
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
      <Card>
        <CardTitle>Recent Admin Actions</CardTitle>
        <div className="space-y-2">
          {(logs as any[]).map(log => (
            <div key={log._id.toString()} className="flex justify-between p-3 bg-gray-50 rounded-lg text-sm">
              <div>
                <span className="font-medium text-gray-900">{log.action}</span>
                <span className="text-gray-500 ml-2">target: {log.target}</span>
              </div>
              <span className="text-gray-400 text-xs">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
