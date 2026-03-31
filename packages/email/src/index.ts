import { useResend, getResendClient, getSmtpTransport } from "./client";
import { verificationEmailHtml, passwordResetEmailHtml } from "./templates";

const DEFAULT_FROM = "Clutch <no-reply@clutch.africa>";

function getFrom(): string {
  return process.env.EMAIL_FROM ?? DEFAULT_FROM;
}

async function sendEmail(to: string, subject: string, html: string) {
  if (useResend()) {
    const resend = getResendClient();
    return resend.emails.send({ from: getFrom(), to, subject, html });
  }

  // Dev mode: use SMTP (Mailpit)
  const transport = getSmtpTransport();
  const result = await transport.sendMail({
    from: getFrom(),
    to,
    subject,
    html,
  });

  console.log(`[email] Sent to ${to} — subject: "${subject}" — view at http://localhost:8025`);
  return result;
}

/**
 * Sends an email verification code to the given address.
 */
export async function sendVerificationCode(to: string, code: string) {
  return sendEmail(to, "Verify your email — Clutch", verificationEmailHtml(code));
}

/**
 * Sends a password reset code to the given address.
 */
export async function sendPasswordResetCode(to: string, code: string) {
  return sendEmail(to, "Reset your password — Clutch", passwordResetEmailHtml(code));
}

export { verificationEmailHtml, passwordResetEmailHtml } from "./templates";
export { getResendClient, getSmtpTransport } from "./client";
