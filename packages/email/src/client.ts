import { Resend } from "resend";
import nodemailer from "nodemailer";

let resendInstance: Resend | null = null;
let smtpTransport: nodemailer.Transporter | null = null;

/**
 * Returns true if Resend is configured (production), false for SMTP/Mailpit (dev).
 */
export function useResend(): boolean {
  return !!process.env.RESEND_API_KEY;
}

/**
 * Returns a singleton Resend client (production).
 */
export function getResendClient(): Resend {
  if (!resendInstance) {
    resendInstance = new Resend(process.env.RESEND_API_KEY!);
  }
  return resendInstance;
}

/**
 * Returns a singleton SMTP transport pointing at Mailpit (dev) or custom SMTP.
 */
export function getSmtpTransport(): nodemailer.Transporter {
  if (!smtpTransport) {
    smtpTransport = nodemailer.createTransport({
      host: process.env.SMTP_HOST ?? "localhost",
      port: Number(process.env.SMTP_PORT ?? 1025),
      secure: false,
    });
  }
  return smtpTransport;
}
