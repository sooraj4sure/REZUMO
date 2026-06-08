import nodemailer from "nodemailer";

export function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

export async function sendVerificationEmail(email: string, token: string) {
  const url = `${process.env.NEXTAUTH_URL}/api/auth/verify-email?token=${token}`;
  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Verify your ATS account",
    html: `<p>Click to verify: <a href="${url}">${url}</a></p>`,
  });
}

export async function sendResetEmail(email: string, token: string) {
  const url = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`;
  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Reset your ATS password",
    html: `<p>Click to reset: <a href="${url}">${url}</a></p>`,
  });
}
