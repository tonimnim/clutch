"use server";

import { auth } from "@clutch/auth";
import { db, eq, and } from "@clutch/db";
import { jobs, mechanicProfiles, users } from "@clutch/db";

function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function estimateArrival(distanceKm: number): string {
  // Estimate ~30km/h average speed in urban areas
  const minutes = Math.max(5, Math.round((distanceKm / 30) * 60));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMin = minutes % 60;
  return remainingMin > 0 ? `${hours}h ${remainingMin}m` : `${hours}h`;
}

export async function getNearbyMechanics(jobId: string) {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  try {
    // Get the job to find pickup location
    const [job] = await db
      .select({
        pickupLat: jobs.pickupLat,
        pickupLng: jobs.pickupLng,
        driverId: jobs.driverId,
      })
      .from(jobs)
      .where(eq(jobs.id, jobId))
      .limit(1);

    if (!job) {
      return { error: "Job not found." };
    }

    if (job.driverId !== session.user.id) {
      return { error: "You are not authorized to view this job." };
    }

    const pickupLat = Number(job.pickupLat);
    const pickupLng = Number(job.pickupLng);

    // Fetch online, verified mechanics with location
    const mechanicRows = await db
      .select({
        id: mechanicProfiles.id,
        userId: mechanicProfiles.userId,
        lastLat: mechanicProfiles.lastLat,
        lastLng: mechanicProfiles.lastLng,
        ratingAvg: mechanicProfiles.ratingAvg,
        totalJobs: mechanicProfiles.totalJobs,
        specializations: mechanicProfiles.specializations,
        name: users.name,
        avatarUrl: users.avatarUrl,
      })
      .from(mechanicProfiles)
      .innerJoin(users, eq(mechanicProfiles.userId, users.id))
      .where(
        and(
          eq(mechanicProfiles.isOnline, true),
          eq(mechanicProfiles.verificationStatus, "verified")
        )
      );

    // Filter by distance (~20km) and sort
    const maxDistance = 20; // km

    const mechanicsWithDistance = mechanicRows
      .filter((m) => m.lastLat !== null && m.lastLng !== null)
      .map((m) => ({
        id: m.id,
        userId: m.userId,
        name: m.name,
        avatarUrl: m.avatarUrl,
        ratingAvg: m.ratingAvg,
        totalJobs: m.totalJobs,
        specializations: m.specializations,
        distance: haversineDistance(
          pickupLat,
          pickupLng,
          Number(m.lastLat),
          Number(m.lastLng)
        ),
        estimatedArrival: "",
      }))
      .filter((m) => m.distance <= maxDistance)
      .sort((a, b) => a.distance - b.distance)
      .map((m) => ({
        ...m,
        distance: Math.round(m.distance * 10) / 10,
        estimatedArrival: estimateArrival(m.distance),
      }));

    return { mechanics: mechanicsWithDistance };
  } catch (err) {
    console.error("Failed to fetch nearby mechanics:", err);
    return { error: "Failed to find mechanics. Please try again." };
  }
}

export async function selectMechanic(jobId: string, mechanicId: string) {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  try {
    // Verify job belongs to this driver and is pending
    const [job] = await db
      .select({
        driverId: jobs.driverId,
        status: jobs.status,
      })
      .from(jobs)
      .where(eq(jobs.id, jobId))
      .limit(1);

    if (!job) {
      return { error: "Job not found." };
    }

    if (job.driverId !== session.user.id) {
      return { error: "You are not authorized to update this job." };
    }

    if (job.status !== "pending") {
      return { error: "This job has already been assigned or is no longer active." };
    }

    // Verify mechanic exists and is online
    const [mechanic] = await db
      .select({ id: mechanicProfiles.id })
      .from(mechanicProfiles)
      .where(
        and(
          eq(mechanicProfiles.userId, mechanicId),
          eq(mechanicProfiles.isOnline, true)
        )
      )
      .limit(1);

    if (!mechanic) {
      return { error: "Mechanic is no longer available." };
    }

    // Update job with mechanic and status
    await db
      .update(jobs)
      .set({
        mechanicId: mechanicId,
        status: "matched",
        updatedAt: new Date(),
      })
      .where(eq(jobs.id, jobId));

    return { success: true };
  } catch (err) {
    console.error("Failed to select mechanic:", err);
    return { error: "Failed to select mechanic. Please try again." };
  }
}
