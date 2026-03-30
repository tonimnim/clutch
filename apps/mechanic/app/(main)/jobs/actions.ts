"use server";

import { auth } from "@clutch/auth";
import {
  db,
  eq,
  and,
  desc,
  sql,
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
      agreedPrice: jobs.agreedPrice,
      createdAt: jobs.createdAt,
      driverName: users.name,
      driverPhone: users.phone,
    })
    .from(jobs)
    .innerJoin(users, eq(users.id, jobs.driverId))
    .where(
      and(
        eq(jobs.mechanicId, session.user.id),
        sql`${jobs.status} IN ('matched', 'pending')`
      )
    )
    .orderBy(desc(jobs.createdAt));

  return jobList;
}

export async function acceptJob(jobId: string) {
  const session = await getMechanicSession();

  // Validate the job is assigned to this mechanic and in matched status
  const [job] = await db
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.id, jobId),
        eq(jobs.mechanicId, session.user.id),
        eq(jobs.status, "matched")
      )
    )
    .limit(1);

  if (!job) {
    return { error: "Job not found or cannot be accepted" };
  }

  await db
    .update(jobs)
    .set({ status: "en_route", updatedAt: new Date() })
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
        sql`${jobs.status} IN ('matched', 'pending')`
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
  newStatus: "arrived" | "in_progress" | "completed"
) {
  const session = await getMechanicSession();

  // Determine valid previous status
  const validTransitions: Record<string, string> = {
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

  // If completing, require agreed price
  if (newStatus === "completed" && !job.agreedPrice) {
    return { error: "Please set an agreed price before completing the job" };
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

export async function setAgreedPrice(jobId: string, price: number) {
  const session = await getMechanicSession();

  if (price <= 0) {
    return { error: "Price must be greater than zero" };
  }

  const [job] = await db
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.id, jobId),
        eq(jobs.mechanicId, session.user.id),
        sql`${jobs.status} IN ('en_route', 'arrived', 'in_progress')`
      )
    )
    .limit(1);

  if (!job) {
    return { error: "Job not found or cannot set price" };
  }

  await db
    .update(jobs)
    .set({ agreedPrice: price, updatedAt: new Date() })
    .where(eq(jobs.id, jobId));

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
        sql`${jobs.status} IN ('matched', 'en_route', 'arrived', 'in_progress')`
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

  const [job] = await db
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
    })
    .from(jobs)
    .innerJoin(users, eq(users.id, jobs.driverId))
    .where(
      and(eq(jobs.id, jobId), eq(jobs.mechanicId, session.user.id))
    )
    .limit(1);

  if (!job) return null;

  // Try to get driver vehicle info
  const [vehicleInfo] = await db
    .select({
      make: driverVehicles.make,
      model: driverVehicles.model,
      year: driverVehicles.year,
      plateNumber: driverVehicles.plateNumber,
    })
    .from(driverVehicles)
    .innerJoin(
      jobs,
      eq(jobs.driverVehicleId, driverVehicles.id)
    )
    .where(eq(jobs.id, jobId))
    .limit(1);

  return { ...job, vehicle: vehicleInfo ?? null };
}
