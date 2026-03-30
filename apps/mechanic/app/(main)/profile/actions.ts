"use server";

import { auth, signOut } from "@clutch/auth";
import { db, eq, mechanicProfiles, users } from "@clutch/db";
import { redirect } from "next/navigation";

const ALL_SPECIALIZATIONS = [
  "Engine",
  "Electrical",
  "Tyres",
  "Bodywork",
  "Gearbox",
  "AC/Cooling",
  "Brakes",
  "Suspension",
  "Diagnostics",
  "General",
] as const;

const ALL_CAR_BRANDS = [
  "Toyota",
  "Honda",
  "Nissan",
  "Mercedes-Benz",
  "BMW",
  "Volkswagen",
  "Hyundai",
  "Kia",
  "Ford",
  "Isuzu",
  "Mitsubishi",
  "Suzuki",
  "Peugeot",
  "Subaru",
  "Mazda",
] as const;

async function requireMechanic() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "mechanic") {
    redirect("/login");
  }
  return session.user;
}

export async function getProfile() {
  const sessionUser = await requireMechanic();

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, sessionUser.id))
    .limit(1);

  if (!user) redirect("/login");

  const [profile] = await db
    .select()
    .from(mechanicProfiles)
    .where(eq(mechanicProfiles.userId, user.id))
    .limit(1);

  return { user, profile };
}

export type UpdateProfileState = {
  error?: string;
  success?: boolean;
};

export async function updateProfile(
  _prev: UpdateProfileState,
  formData: FormData
): Promise<UpdateProfileState> {
  const sessionUser = await requireMechanic();

  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;
  const specializations = formData.getAll("specializations") as string[];
  const carBrands = formData.getAll("carBrands") as string[];
  const businessName = formData.get("businessName") as string | null;
  const businessAddress = formData.get("businessAddress") as string | null;

  // Validate
  if (!name || name.trim().length < 2) {
    return { error: "Name must be at least 2 characters." };
  }

  if (!phone || phone.trim().length < 8) {
    return { error: "Please enter a valid phone number." };
  }

  if (specializations.length > 2) {
    return { error: "You can select up to 2 specializations." };
  }

  if (carBrands.length > 5) {
    return { error: "You can select up to 5 car brands." };
  }

  // Validate values are from the allowed lists
  for (const s of specializations) {
    if (!ALL_SPECIALIZATIONS.includes(s as (typeof ALL_SPECIALIZATIONS)[number])) {
      return { error: `Invalid specialization: ${s}` };
    }
  }

  for (const b of carBrands) {
    if (!ALL_CAR_BRANDS.includes(b as (typeof ALL_CAR_BRANDS)[number])) {
      return { error: `Invalid car brand: ${b}` };
    }
  }

  // Update user table
  await db
    .update(users)
    .set({ name: name.trim(), phone: phone.trim() })
    .where(eq(users.id, sessionUser.id));

  // Update mechanic profile
  const [profile] = await db
    .select({ id: mechanicProfiles.id })
    .from(mechanicProfiles)
    .where(eq(mechanicProfiles.userId, sessionUser.id))
    .limit(1);

  if (profile) {
    await db
      .update(mechanicProfiles)
      .set({
        specializations,
        carBrands,
        businessName: businessName?.trim() || null,
        businessAddress: businessAddress?.trim() || null,
      })
      .where(eq(mechanicProfiles.id, profile.id));
  }

  return { success: true };
}

export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}
