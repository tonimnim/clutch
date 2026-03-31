"use server";

import { auth } from "@clutch/auth";
import { db, eq, and } from "@clutch/db";
import { jobs, driverVehicles } from "@clutch/db";

interface CreateJobInput {
  issueType: string;
  description?: string;
  pickupLat: number;
  pickupLng: number;
  driverVehicleId?: string;
}

export async function createJob(input: CreateJobInput) {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in to request help." };
  }

  if (session.user.role !== "driver") {
    return { error: "Only drivers can create help requests." };
  }

  const validIssueTypes = [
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
  ];

  if (!validIssueTypes.includes(input.issueType)) {
    return { error: "Invalid issue type." };
  }

  if (
    typeof input.pickupLat !== "number" ||
    typeof input.pickupLng !== "number"
  ) {
    return { error: "Invalid location coordinates." };
  }

  // Verify vehicle belongs to this driver
  if (input.driverVehicleId) {
    const [vehicle] = await db
      .select({ id: driverVehicles.id })
      .from(driverVehicles)
      .where(and(eq(driverVehicles.id, input.driverVehicleId), eq(driverVehicles.driverId, session.user.id)))
      .limit(1);
    if (!vehicle) return { error: "Vehicle not found." };
  }

  try {
    const [newJob] = await db
      .insert(jobs)
      .values({
        driverId: session.user.id,
        issueType: input.issueType as (typeof jobs.$inferInsert)["issueType"],
        description: input.description || null,
        pickupLat: String(input.pickupLat),
        pickupLng: String(input.pickupLng),
        driverVehicleId: input.driverVehicleId || null,
        status: "pending",
      })
      .returning({ id: jobs.id });

    return { jobId: newJob.id };
  } catch (err) {
    console.error("Failed to create job:", err);
    return { error: "Failed to create help request. Please try again." };
  }
}

export async function getDriverVehicles() {
  const session = await auth();
  if (!session?.user) {
    return { vehicles: [] };
  }

  try {
    const vehicleRows = await db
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

    return { vehicles: vehicleRows };
  } catch (err) {
    console.error("Failed to fetch vehicles:", err);
    return { vehicles: [] };
  }
}
