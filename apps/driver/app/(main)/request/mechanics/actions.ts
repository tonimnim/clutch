"use server";

import { auth } from "@clutch/auth";
import { db, eq, and, findNearbyMechanics } from "@clutch/db";
import { jobs, mechanicProfiles } from "@clutch/db";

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

    // Fetch nearby mechanics via PostGIS spatial query
    const nearbyRows = await findNearbyMechanics(pickupLat, pickupLng);

    const mechanicsWithDistance = nearbyRows.map((m) => {
      const distanceKm = Math.round(Number(m.distanceKm) * 10) / 10;
      return {
        id: m.profileId as string,
        userId: m.userId as string,
        name: m.name as string,
        avatarUrl: m.avatarUrl as string | null,
        ratingAvg: m.ratingAvg as string | null,
        totalJobs: m.totalJobs as number,
        specializations: m.specializations as string[] | null,
        distance: distanceKm,
        estimatedArrival: estimateArrival(distanceKm),
      };
    });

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
