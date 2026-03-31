"use server";

import { auth } from "@clutch/auth";
import {
  db,
  eq,
  and,
  desc,
  inArray,
  jobs,
  users,
  driverVehicles,
} from "@clutch/db";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

async function getMechanicSession() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "mechanic") redirect("/login");
  return session;
}

export async function getJobRequests() {
  const session = await getMechanicSession();

  const jobList = await db
    .select({
      id: jobs.id,
      issueType: jobs.issueType,
      description: jobs.description,
      pickupAddress: jobs.pickupAddress,
      pickupLat: jobs.pickupLat,
      pickupLng: jobs.pickupLng,
      status: jobs.status,
      createdAt: jobs.createdAt,
      driverName: users.name,
      driverPhone: users.phone,
    })
    .from(jobs)
    .innerJoin(users, eq(users.id, jobs.driverId))
    .where(
      and(
        eq(jobs.mechanicId, session.user.id),
        eq(jobs.status, 'pending')
      )
    )
    .orderBy(desc(jobs.createdAt));

  return jobList;
}

export async function acceptJob(jobId: string) {
  const session = await getMechanicSession();

  // Validate the job is assigned to this mechanic and in pending status
  const [job] = await db
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.id, jobId),
        eq(jobs.mechanicId, session.user.id),
        eq(jobs.status, "pending")
      )
    )
    .limit(1);

  if (!job) {
    return { error: "Job not found or cannot be accepted" };
  }

  await db
    .update(jobs)
    .set({ status: "accepted", updatedAt: new Date() })
    .where(eq(jobs.id, jobId));

  revalidatePath("/");
  revalidatePath("/jobs");
  return { success: true };
}

export async function declineJob(jobId: string, reason: string) {
  const session = await getMechanicSession();

  const [job] = await db
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.id, jobId),
        eq(jobs.mechanicId, session.user.id),
        eq(jobs.status, 'pending')
      )
    )
    .limit(1);

  if (!job) {
    return { error: "Job not found or cannot be declined" };
  }

  await db
    .update(jobs)
    .set({
      status: "cancelled",
      cancelledById: session.user.id,
      cancellationReason: reason || "Declined by mechanic",
      updatedAt: new Date(),
    })
    .where(eq(jobs.id, jobId));

  revalidatePath("/");
  revalidatePath("/jobs");
  return { success: true };
}

export async function updateJobStatus(
  jobId: string,
  newStatus: "en_route" | "arrived" | "in_progress" | "completed"
) {
  const session = await getMechanicSession();

  // Determine valid previous status
  const validTransitions: Record<string, string> = {
    en_route: "accepted",
    arrived: "en_route",
    in_progress: "arrived",
    completed: "in_progress",
  };

  const requiredPrevious = validTransitions[newStatus];
  if (!requiredPrevious) {
    return { error: "Invalid status transition" };
  }

  const [job] = await db
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.id, jobId),
        eq(jobs.mechanicId, session.user.id),
        eq(jobs.status, requiredPrevious as any)
      )
    )
    .limit(1);

  if (!job) {
    return { error: "Job not found or invalid status transition" };
  }

  await db
    .update(jobs)
    .set({ status: newStatus, updatedAt: new Date() })
    .where(eq(jobs.id, jobId));

  revalidatePath("/");
  revalidatePath("/jobs");
  revalidatePath(`/jobs/${jobId}`);
  return { success: true };
}

export async function cancelJob(jobId: string, reason: string) {
  const session = await getMechanicSession();

  const [job] = await db
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.id, jobId),
        eq(jobs.mechanicId, session.user.id),
        inArray(jobs.status, ['accepted', 'en_route', 'arrived', 'in_progress'])
      )
    )
    .limit(1);

  if (!job) {
    return { error: "Job not found or cannot be cancelled" };
  }

  await db
    .update(jobs)
    .set({
      status: "cancelled",
      cancelledById: session.user.id,
      cancellationReason: reason,
      updatedAt: new Date(),
    })
    .where(eq(jobs.id, jobId));

  revalidatePath("/");
  revalidatePath("/jobs");
  revalidatePath(`/jobs/${jobId}`);
  return { success: true };
}

export async function getJobDetail(jobId: string) {
  const session = await getMechanicSession();

  const [row] = await db
    .select({
      id: jobs.id,
      issueType: jobs.issueType,
      description: jobs.description,
      pickupAddress: jobs.pickupAddress,
      pickupLat: jobs.pickupLat,
      pickupLng: jobs.pickupLng,
      status: jobs.status,
      agreedPrice: jobs.agreedPrice,
      createdAt: jobs.createdAt,
      updatedAt: jobs.updatedAt,
      driverName: users.name,
      driverPhone: users.phone,
      driverAvatar: users.avatarUrl,
      vehicleMake: driverVehicles.make,
      vehicleModel: driverVehicles.model,
      vehicleYear: driverVehicles.year,
      vehiclePlateNumber: driverVehicles.plateNumber,
    })
    .from(jobs)
    .innerJoin(users, eq(users.id, jobs.driverId))
    .leftJoin(driverVehicles, eq(driverVehicles.id, jobs.driverVehicleId))
    .where(
      and(eq(jobs.id, jobId), eq(jobs.mechanicId, session.user.id))
    )
    .limit(1);

  if (!row) return null;

  const { vehicleMake, vehicleModel, vehicleYear, vehiclePlateNumber, ...job } = row;

  const vehicle = vehicleMake !== null
    ? { make: vehicleMake, model: vehicleModel, year: vehicleYear, plateNumber: vehiclePlateNumber }
    : null;

  return { ...job, vehicle };
}
