import { z } from "zod";

export const RegisterSchema = z.object({
  name:     z.string().min(2).max(60),
  email:    z.string().email(),
  password: z.string().min(8).regex(/[A-Z]/, "Need uppercase").regex(/[0-9]/, "Need digit"),
  role:     z.enum(["student", "admin"]).default("student"),
});

export const LoginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

export const ForgotSchema = z.object({ email: z.string().email() });

export const ResetSchema = z.object({
  token:    z.string().min(1),
  password: z.string().min(8),
});
