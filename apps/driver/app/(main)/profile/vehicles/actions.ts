"use server";

import { auth } from "@clutch/auth";
import { db, eq, and, driverVehicles } from "@clutch/db";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

async function requireDriver() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "driver") {
    redirect("/login");
  }
  return session.user;
}

export async function getVehicles() {
  const user = await requireDriver();

  return db
    .select()
    .from(driverVehicles)
    .where(eq(driverVehicles.driverId, user.id));
}

export async function getVehicle(id: string) {
  const user = await requireDriver();

  const [vehicle] = await db
    .select()
    .from(driverVehicles)
    .where(and(eq(driverVehicles.id, id), eq(driverVehicles.driverId, user.id)));

  return vehicle ?? null;
}

export type VehicleActionState = {
  error?: string;
  success?: boolean;
};

export async function addVehicle(
  _prevState: VehicleActionState,
  formData: FormData
): Promise<VehicleActionState> {
  const user = await requireDriver();

  const make = (formData.get("make") as string)?.trim();
  const model = (formData.get("model") as string)?.trim();
  const yearStr = formData.get("year") as string;
  const plateNumber = (formData.get("plateNumber") as string)?.trim();
  const isDefault = formData.get("isDefault") === "on";

  if (!make || !model) {
    return { error: "Make and model are required." };
  }

  const year = parseInt(yearStr, 10);
  if (isNaN(year) || year < 1990 || year > 2026) {
    return { error: "Year must be between 1990 and 2026." };
  }

  if (isDefault) {
    await db
      .update(driverVehicles)
      .set({ isDefault: false })
      .where(eq(driverVehicles.driverId, user.id));
  }

  await db.insert(driverVehicles).values({
    driverId: user.id,
    make,
    model,
    year,
    plateNumber: plateNumber || null,
    isDefault,
  });

  revalidatePath("/profile");
  redirect("/profile");
}

export async function updateVehicle(
  _prevState: VehicleActionState,
  formData: FormData
): Promise<VehicleActionState> {
  const user = await requireDriver();

  const id = formData.get("id") as string;
  const make = (formData.get("make") as string)?.trim();
  const model = (formData.get("model") as string)?.trim();
  const yearStr = formData.get("year") as string;
  const plateNumber = (formData.get("plateNumber") as string)?.trim();
  const isDefault = formData.get("isDefault") === "on";

  if (!make || !model) {
    return { error: "Make and model are required." };
  }

  const year = parseInt(yearStr, 10);
  if (isNaN(year) || year < 1990 || year > 2026) {
    return { error: "Year must be between 1990 and 2026." };
  }

  // Verify ownership
  const [existing] = await db
    .select()
    .from(driverVehicles)
    .where(and(eq(driverVehicles.id, id), eq(driverVehicles.driverId, user.id)));

  if (!existing) {
    return { error: "Vehicle not found." };
  }

  if (isDefault) {
    await db
      .update(driverVehicles)
      .set({ isDefault: false })
      .where(eq(driverVehicles.driverId, user.id));
  }

  await db
    .update(driverVehicles)
    .set({ make, model, year, plateNumber: plateNumber || null, isDefault })
    .where(eq(driverVehicles.id, id));

  revalidatePath("/profile");
  redirect("/profile");
}

export async function deleteVehicle(id: string) {
  const user = await requireDriver();

  await db
    .delete(driverVehicles)
    .where(and(eq(driverVehicles.id, id), eq(driverVehicles.driverId, user.id)));

  revalidatePath("/profile");
  redirect("/profile");
}

export async function setDefaultVehicle(id: string) {
  const user = await requireDriver();

  // Unset all defaults for this driver
  await db
    .update(driverVehicles)
    .set({ isDefault: false })
    .where(eq(driverVehicles.driverId, user.id));

  // Set the selected vehicle as default
  await db
    .update(driverVehicles)
    .set({ isDefault: true })
    .where(and(eq(driverVehicles.id, id), eq(driverVehicles.driverId, user.id)));

  revalidatePath("/profile");
}
