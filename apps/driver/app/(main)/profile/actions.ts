"use server";

import { auth, signOut } from "@clutch/auth";
import { db, eq, and, count, avg, users, driverVehicles, jobs, ratings } from "@clutch/db";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

async function requireDriver() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "driver") {
    redirect("/login");
  }
  return session.user;
}

export async function getDriverProfile() {
  const user = await requireDriver();

  const [profile] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      avatarUrl: users.avatarUrl,
    })
    .from(users)
    .where(eq(users.id, user.id));

  if (!profile) {
    redirect("/login");
  }

  const vehicles = await db
    .select()
    .from(driverVehicles)
    .where(eq(driverVehicles.driverId, user.id));

  const [jobStats] = await db
    .select({ totalJobs: count() })
    .from(jobs)
    .where(eq(jobs.driverId, user.id));

  const [ratingStats] = await db
    .select({ avgRating: avg(ratings.score) })
    .from(ratings)
    .where(eq(ratings.ratedById, user.id));

  return {
    profile,
    vehicles,
    totalJobs: jobStats?.totalJobs ?? 0,
    avgRating: ratingStats?.avgRating ? parseFloat(ratingStats.avgRating) : null,
  };
}

export type ProfileActionState = {
  error?: string;
  success?: boolean;
};

export async function updateProfile(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const user = await requireDriver();

  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;

  if (!name || name.trim().length < 2) {
    return { error: "Name must be at least 2 characters." };
  }

  if (!phone || phone.trim().length < 10) {
    return { error: "Please enter a valid phone number." };
  }

  await db
    .update(users)
    .set({ name: name.trim(), phone: phone.trim() })
    .where(eq(users.id, user.id));

  revalidatePath("/profile");
  return { success: true };
}

export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}
