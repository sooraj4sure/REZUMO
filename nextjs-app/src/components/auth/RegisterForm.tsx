"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RegisterSchema } from "@/schemas/auth.schema";
import { z } from "zod";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

type RegisterForm = z.infer<typeof RegisterSchema>;

export function RegisterForm() {
  const router = useRouter();
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterForm>({ resolver: zodResolver(RegisterSchema) });
  const onSubmit = async (data: RegisterForm) => {
    const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (res.ok) setSuccess(true);
  };
  if (success) return <div className="text-green-600 text-sm">Registration successful! Check your email to verify your account.</div>;
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Full Name" {...register("name")} error={errors.name?.message} />
      <Input label="Email" type="email" {...register("email")} error={errors.email?.message} />
      <Input label="Password" type="password" {...register("password")} error={errors.password?.message} />
      <Button type="submit" loading={isSubmitting} className="w-full">Create Account</Button>
    </form>
  );
}
