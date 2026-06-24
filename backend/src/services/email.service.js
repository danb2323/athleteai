import nodemailer from "nodemailer";

// Lazily creates a transporter so the app can boot without SMTP creds in
// local dev (emails just get logged to the console instead of sent).
let transporter;
const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
  }
  return transporter;
};

export const sendPasswordResetEmail = async (toEmail, rawToken) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${rawToken}`;

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.log(`[DEV EMAIL] Password reset link for ${toEmail}: ${resetUrl}`);
    return;
  }

  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM || "AthleteAI <no-reply@athleteai.app>",
    to: toEmail,
    subject: "Reset your AthleteAI password",
    html: `
      <p>We received a request to reset your AthleteAI password.</p>
      <p><a href="${resetUrl}">Click here to set a new password</a> (link expires in 1 hour).</p>
      <p>If you didn't request this, you can safely ignore this email.</p>
    `,
  });
};
