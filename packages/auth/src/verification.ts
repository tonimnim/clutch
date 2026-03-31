"use server";

import { db, eq, and, desc, isNull, sql, gte, users, verificationCodes } from "@clutch/db";
import { sendVerificationCode, sendPasswordResetCode } from "@clutch/email";
import { hashPassword } from "./password";

// Helper: generate random 6-digit code
function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export type VerificationActionState = {
  error?: string;
  success?: boolean;
};

// --- EMAIL VERIFICATION ---

export async function sendVerificationCodeAction(
  email: string
): Promise<VerificationActionState> {
  // 1. Find user by email
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) return { error: "No account found with this email" };
  if (user.emailVerified) return { error: "Email is already verified" };

  // 2. Rate limit: check if a code was sent in the last 60 seconds
  const [recentCode] = await db
    .select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.userId, user.id),
        eq(verificationCodes.type, "email_verification")
      )
    )
    .orderBy(desc(verificationCodes.createdAt))
    .limit(1);

  if (recentCode) {
    const secondsSince = (Date.now() - recentCode.createdAt.getTime()) / 1000;
    if (secondsSince < 60) {
      return { error: "Please wait before requesting another code" };
    }
  }

  // 3. Generate code, store in DB with 10-min expiry
  const code = generateCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await db.insert(verificationCodes).values({
    userId: user.id,
    code,
    type: "email_verification",
    expiresAt,
  });

  // 4. Send email
  await sendVerificationCode(email, code);

  return { success: true };
}

export async function verifyEmailAction(
  email: string,
  code: string
): Promise<VerificationActionState> {
  // 1. Find user
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) return { error: "No account found" };
  if (user.emailVerified) return { success: true }; // already verified

  // 2. Check brute force: count failed attempts in last 15 minutes
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
  const recentCodes = await db
    .select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.userId, user.id),
        eq(verificationCodes.type, "email_verification"),
        gte(verificationCodes.createdAt, fifteenMinutesAgo)
      )
    );
  const totalAttempts = recentCodes.reduce((sum, c) => sum + c.attempts, 0);
  if (totalAttempts >= 5) {
    return { error: "Too many attempts. Please request a new code." };
  }

  // 3. Find the most recent unused code (for incrementing attempts on failure)
  const [mostRecentCode] = await db
    .select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.userId, user.id),
        eq(verificationCodes.type, "email_verification"),
        isNull(verificationCodes.usedAt)
      )
    )
    .orderBy(desc(verificationCodes.createdAt))
    .limit(1);

  // 4. Find matching unused code that hasn't expired
  const [validCode] = await db
    .select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.userId, user.id),
        eq(verificationCodes.code, code),
        eq(verificationCodes.type, "email_verification"),
        isNull(verificationCodes.usedAt)
      )
    )
    .orderBy(desc(verificationCodes.createdAt))
    .limit(1);

  if (!validCode) {
    if (mostRecentCode) {
      await db.update(verificationCodes).set({ attempts: sql`${verificationCodes.attempts} + 1` }).where(eq(verificationCodes.id, mostRecentCode.id));
    }
    return { error: "Invalid verification code" };
  }
  if (validCode.expiresAt < new Date()) {
    await db.update(verificationCodes).set({ attempts: sql`${verificationCodes.attempts} + 1` }).where(eq(verificationCodes.id, validCode.id));
    return { error: "Code has expired. Please request a new one" };
  }

  // 3. Mark code as used
  await db.update(verificationCodes).set({ usedAt: new Date() }).where(eq(verificationCodes.id, validCode.id));

  // 4. Mark user email as verified
  await db.update(users).set({ emailVerified: true, updatedAt: new Date() }).where(eq(users.id, user.id));

  return { success: true };
}

// --- PASSWORD RESET ---

export async function requestPasswordResetAction(
  email: string
): Promise<VerificationActionState> {
  // 1. Find user — return success even if not found (don't leak user existence)
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) return { success: true }; // silent success to prevent enumeration

  // 2. Rate limit same as verification
  const [recentCode] = await db
    .select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.userId, user.id),
        eq(verificationCodes.type, "password_reset")
      )
    )
    .orderBy(desc(verificationCodes.createdAt))
    .limit(1);

  if (recentCode) {
    const secondsSince = (Date.now() - recentCode.createdAt.getTime()) / 1000;
    if (secondsSince < 60) {
      return { success: true }; // silent - don't reveal rate limit
    }
  }

  // 3. Generate code, store with 10-min expiry
  const code = generateCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await db.insert(verificationCodes).values({
    userId: user.id,
    code,
    type: "password_reset",
    expiresAt,
  });

  // 4. Send email
  await sendPasswordResetCode(email, code);

  return { success: true };
}

export async function resetPasswordAction(
  email: string,
  code: string,
  newPassword: string
): Promise<VerificationActionState> {
  if (newPassword.length < 8) return { error: "Password must be at least 8 characters" };

  // 1. Find user
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) return { error: "Invalid request" };

  // 2. Check brute force: count failed attempts in last 15 minutes
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
  const recentCodes = await db
    .select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.userId, user.id),
        eq(verificationCodes.type, "password_reset"),
        gte(verificationCodes.createdAt, fifteenMinutesAgo)
      )
    );
  const totalAttempts = recentCodes.reduce((sum, c) => sum + c.attempts, 0);
  if (totalAttempts >= 5) {
    return { error: "Too many attempts. Please request a new code." };
  }

  // 3. Find the most recent unused code (for incrementing attempts on failure)
  const [mostRecentCode] = await db
    .select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.userId, user.id),
        eq(verificationCodes.type, "password_reset"),
        isNull(verificationCodes.usedAt)
      )
    )
    .orderBy(desc(verificationCodes.createdAt))
    .limit(1);

  // 4. Find valid unused code
  const [validCode] = await db
    .select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.userId, user.id),
        eq(verificationCodes.code, code),
        eq(verificationCodes.type, "password_reset"),
        isNull(verificationCodes.usedAt)
      )
    )
    .orderBy(desc(verificationCodes.createdAt))
    .limit(1);

  if (!validCode) {
    if (mostRecentCode) {
      await db.update(verificationCodes).set({ attempts: sql`${verificationCodes.attempts} + 1` }).where(eq(verificationCodes.id, mostRecentCode.id));
    }
    return { error: "Invalid or expired reset code" };
  }
  if (validCode.expiresAt < new Date()) {
    await db.update(verificationCodes).set({ attempts: sql`${verificationCodes.attempts} + 1` }).where(eq(verificationCodes.id, validCode.id));
    return { error: "Code has expired. Please request a new one" };
  }

  // 3. Hash new password, update user
  const hashed = await hashPassword(newPassword);
  await db.update(users).set({ password: hashed, updatedAt: new Date() }).where(eq(users.id, user.id));

  // 4. Mark code as used
  await db.update(verificationCodes).set({ usedAt: new Date() }).where(eq(verificationCodes.id, validCode.id));

  return { success: true };
}
