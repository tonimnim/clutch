"use server";

import { db, eq, or, users } from "@clutch/db";
import { mechanicProfiles } from "@clutch/db";
import { hashPassword } from "@clutch/auth";
import { sendVerificationCodeAction } from "@clutch/auth/verification";

export type MechanicSignUpState = {
  error?: string;
  success?: boolean;
};

export async function mechanicSignUpAction(
  _prev: MechanicSignUpState,
  formData: FormData
): Promise<MechanicSignUpState> {
  const name = formData.get("name") as string | null;
  const email = formData.get("email") as string | null;
  const phone = formData.get("phone") as string | null;
  const password = formData.get("password") as string | null;
  const mechanicType = formData.get("mechanicType") as string | null;
  const businessName = formData.get("businessName") as string | null;
  const businessAddress = formData.get("businessAddress") as string | null;

  // Validate required fields
  if (!name || name.length < 1) return { error: "Name is required" };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { error: "Invalid email" };
  if (!phone || phone.length < 7) return { error: "Invalid phone number" };
  if (!password || password.length < 8)
    return { error: "Password must be at least 8 characters" };
  if (!mechanicType || !["individual", "garage"].includes(mechanicType))
    return { error: "Please select mechanic type" };

  // Garage requires business name
  if (mechanicType === "garage" && (!businessName || businessName.length < 2)) {
    return { error: "Business name is required for garages" };
  }

  // Check for duplicates
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(or(eq(users.email, email), eq(users.phone, phone)))
    .limit(1);

  if (existing) {
    return { error: "A user with this email or phone already exists" };
  }

  const hashed = await hashPassword(password);

  // Create user + mechanic profile in sequence
  const [newUser] = await db
    .insert(users)
    .values({
      name,
      email,
      phone,
      password: hashed,
      role: "mechanic",
    })
    .returning({ id: users.id });

  // Create mechanic profile with type
  await db.insert(mechanicProfiles).values({
    userId: newUser.id,
    mechanicType: mechanicType as "individual" | "garage",
    businessName: mechanicType === "garage" ? businessName : null,
    businessAddress: mechanicType === "garage" ? businessAddress : null,
  });

  await sendVerificationCodeAction(email);

  return { success: true };
}
