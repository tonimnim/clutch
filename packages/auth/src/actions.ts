"use server";

import { db, eq, or, users } from "@clutch/db";
import { signIn } from "./index";
import { hashPassword } from "./password";
import { publicSignUpSchema, signInSchema, identifierType } from "./validation";
import { AuthError } from "next-auth";
import { sendVerificationCodeAction } from "./verification";

export type AuthActionState = {
  error?: string;
  success?: boolean;
};

export async function signUpAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    role: formData.get("role"),
  };

  const parsed = publicSignUpSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const { name, email, phone, password, role } = parsed.data;

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(or(eq(users.email, email), eq(users.phone, phone)))
    .limit(1);

  if (existing) {
    return { error: "An account with this email or phone may already exist. Please sign in instead." };
  }

  const hashed = await hashPassword(password);

  await db.insert(users).values({
    name,
    email,
    phone,
    password: hashed,
    role,
  });

  // Send verification code
  await sendVerificationCodeAction(email);

  // Auto sign in (user is unverified, proxy will redirect to /verify)
  try {
    await signIn("credentials", {
      identifier: email,
      password,
      redirect: false,
    });
  } catch {
    // Sign-in failed — user will sign in manually after verification
  }

  return { success: true };
}

export async function signInAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  };

  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    await signIn("credentials", {
      ...parsed.data,
      redirect: false,
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid credentials" };
    }
    throw error;
  }
}
