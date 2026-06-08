import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string; email: string; passwordHash: string;
  role: "student" | "admin"; isVerified: boolean; isSuspended: boolean;
  verifyToken: string | null; verifyTokenExpiry: Date | null;
  resetToken: string | null; resetTokenExpiry: Date | null;
  profileComplete: number; createdAt: Date; updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  name:              { type: String, required: true, trim: true },
  email:             { type: String, required: true, unique: true, lowercase: true, index: true },
  passwordHash:      { type: String, required: true },
  role:              { type: String, enum: ["student", "admin"], default: "student" },
  isVerified:        { type: Boolean, default: false },
  isSuspended:       { type: Boolean, default: false },
  verifyToken:       { type: String, default: null },
  verifyTokenExpiry: { type: Date, default: null },
  resetToken:        { type: String, default: null },
  resetTokenExpiry:  { type: Date, default: null },
  profileComplete:   { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
