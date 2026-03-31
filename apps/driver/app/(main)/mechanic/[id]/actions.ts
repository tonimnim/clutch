"use server";

import { auth } from "@clutch/auth";
import { db, eq, and } from "@clutch/db";
import {
  users,
  mechanicProfiles,
  jobs,
  driverVehicles,
} from "@clutch/db";

export async function getMechanicDetail(mechanicId: string) {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  try {
    const [row] = await db
      .select({
        userId: users.id,
        name: users.name,
        phone: users.phone,
        avatarUrl: users.avatarUrl,
        mechanicType: mechanicProfiles.mechanicType,
        businessName: mechanicProfiles.businessName,
        businessAddress: mechanicProfiles.businessAddress,
        specializations: mechanicProfiles.specializations,
        carBrands: mechanicProfiles.carBrands,
        ratingAvg: mechanicProfiles.ratingAvg,
        totalJobs: mechanicProfiles.totalJobs,
        verificationStatus: mechanicProfiles.verificationStatus,
        isOnline: mechanicProfiles.isOnline,
        lastLat: mechanicProfiles.lastLat,
        lastLng: mechanicProfiles.lastLng,
      })
      .from(mechanicProfiles)
      .innerJoin(users, eq(users.id, mechanicProfiles.userId))
      .where(eq(mechanicProfiles.userId, mechanicId))
      .limit(1);

    if (!row) {
      return { error: "Mechanic not found." };
    }

    // Estimate distance and arrival if driver has a location in context
    // For now we surface the raw mechanic data and let the client handle display
    return {
      mechanic: {
        userId: row.userId,
        name: row.name,
        phone: row.phone,
        avatarUrl: row.avatarUrl,
        mechanicType: row.mechanicType,
        businessName: row.businessName,
        businessAddress: row.businessAddress,
        specializations: row.specializations ?? [],
        carBrands: row.carBrands ?? [],
        ratingAvg: row.ratingAvg,
        totalJobs: row.totalJobs,
        verificationStatus: row.verificationStatus,
        isOnline: row.isOnline,
      },
    };
  } catch (err) {
    console.error("Failed to fetch mechanic detail:", err);
    return { error: "Failed to load mechanic profile." };
  }
}

export async function getDriverVehiclesForRequest() {
  const session = await auth();
  if (!session?.user) {
    return { vehicles: [] };
  }

  try {
    const vehicles = await db
      .select({
        id: driverVehicles.id,
        make: driverVehicles.make,
        model: driverVehicles.model,
        year: driverVehicles.year,
        plateNumber: driverVehicles.plateNumber,
        isDefault: driverVehicles.isDefault,
      })
      .from(driverVehicles)
      .where(eq(driverVehicles.driverId, session.user.id));

    return { vehicles };
  } catch (err) {
    console.error("Failed to fetch vehicles:", err);
    return { vehicles: [] };
  }
}

const VALID_ISSUE_TYPES = [
  "tyre",
  "battery",
  "engine",
  "tow",
  "electrical",
  "bodywork",
  "gearbox",
  "ac",
  "diagnostics",
  "brakes",
  "oil_change",
  "suspension",
  "other",
] as const;

export async function requestMechanic(
  mechanicId: string,
  issueType: string,
  vehicleId?: string,
  description?: string
) {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in to request help." };
  }

  if (session.user.role !== "driver") {
    return { error: "Only drivers can create help requests." };
  }

  if (!VALID_ISSUE_TYPES.includes(issueType as (typeof VALID_ISSUE_TYPES)[number])) {
    return { error: "Invalid issue type." };
  }

  // Verify mechanic exists
  const [mechanic] = await db
    .select({ userId: mechanicProfiles.userId })
    .from(mechanicProfiles)
    .where(eq(mechanicProfiles.userId, mechanicId))
    .limit(1);

  if (!mechanic) {
    return { error: "Mechanic not found." };
  }

  // Verify vehicle belongs to this driver if provided
  if (vehicleId) {
    const [vehicle] = await db
      .select({ id: driverVehicles.id })
      .from(driverVehicles)
      .where(
        and(
          eq(driverVehicles.id, vehicleId),
          eq(driverVehicles.driverId, session.user.id)
        )
      )
      .limit(1);

    if (!vehicle) {
      return { error: "Vehicle not found." };
    }
  }

  // Use placeholder coords (0,0) — a real app would get GPS from client
  // The job is created with a direct mechanicId so no location browsing needed
  try {
    const [newJob] = await db
      .insert(jobs)
      .values({
        driverId: session.user.id,
        mechanicId,
        issueType: issueType as (typeof jobs.$inferInsert)["issueType"],
        description: description?.trim() || null,
        pickupLat: "0",
        pickupLng: "0",
        driverVehicleId: vehicleId || null,
        status: "pending",
      })
      .returning({ id: jobs.id });

    return { jobId: newJob.id };
  } catch (err) {
    console.error("Failed to create job:", err);
    return { error: "Failed to send request. Please try again." };
  }
}
