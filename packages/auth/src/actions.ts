"use server";

import { db, eq, or, users } from "@clutch/db";
import { signIn } from "./index";
import { hashPassword } from "./password";
import { signUpSchema, signInSchema, identifierType } from "./validation";
import { AuthError } from "next-auth";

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

  const parsed = signUpSchema.safeParse(raw);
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
    return { error: "A user with this email or phone already exists" };
  }

  const hashed = await hashPassword(password);

  await db.insert(users).values({
    name,
    email,
    phone,
    password: hashed,
    role,
  });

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
