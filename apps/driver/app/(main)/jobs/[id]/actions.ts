"use server";

import { auth } from "@clutch/auth";
import { db, eq, and, alias } from "@clutch/db";
import { jobs, users, mechanicProfiles, ratings } from "@clutch/db";

export async function getJob(jobId: string) {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  try {
    const mechanicUsers = alias(users, "mechanic_users");

    const [row] = await db
      .select({
        id: jobs.id,
        issueType: jobs.issueType,
        description: jobs.description,
        status: jobs.status,
        pickupAddress: jobs.pickupAddress,
        pickupLat: jobs.pickupLat,
        pickupLng: jobs.pickupLng,
        createdAt: jobs.createdAt,
        mechanicId: jobs.mechanicId,
        driverId: jobs.driverId,
        mechanicUserId: mechanicUsers.id,
        mechanicName: mechanicUsers.name,
        mechanicPhone: mechanicUsers.phone,
        mechanicAvatarUrl: mechanicUsers.avatarUrl,
        mechanicRatingAvg: mechanicProfiles.ratingAvg,
        mechanicTotalJobs: mechanicProfiles.totalJobs,
      })
      .from(jobs)
      .leftJoin(mechanicUsers, eq(mechanicUsers.id, jobs.mechanicId))
      .leftJoin(mechanicProfiles, eq(mechanicProfiles.userId, jobs.mechanicId))
      .where(eq(jobs.id, jobId))
      .limit(1);

    if (!row) {
      return { error: "Job not found." };
    }

    if (row.driverId !== session.user.id) {
      return { error: "You are not authorized to view this job." };
    }

    const mechanic = row.mechanicUserId
      ? {
          id: row.mechanicUserId,
          name: row.mechanicName as string,
          phone: row.mechanicPhone as string,
          avatarUrl: row.mechanicAvatarUrl,
          ratingAvg: row.mechanicRatingAvg ?? null,
          totalJobs: row.mechanicTotalJobs ?? 0,
        }
      : null;

    // Check if the driver has already rated this job
    const [existingRating] = await db
      .select({ id: ratings.id })
      .from(ratings)
      .where(
        and(
          eq(ratings.jobId, jobId),
          eq(ratings.ratedById, session.user.id)
        )
      )
      .limit(1);

    return {
      job: {
        id: row.id,
        issueType: row.issueType,
        description: row.description,
        status: row.status,
        pickupAddress: row.pickupAddress,
        pickupLat: row.pickupLat,
        pickupLng: row.pickupLng,
        createdAt: row.createdAt.toISOString(),
        mechanic,
      },
      hasRated: !!existingRating,
    };
  } catch (err) {
    console.error("Failed to fetch job:", err);
    return { error: "Failed to load job details." };
  }
}

export async function cancelJob(jobId: string, reason?: string) {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  try {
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
      return { error: "You are not authorized to cancel this job." };
    }

    if (job.status === "completed" || job.status === "cancelled") {
      return { error: "This job cannot be cancelled." };
    }

    await db
      .update(jobs)
      .set({
        status: "cancelled",
        cancelledById: session.user.id,
        cancellationReason: reason || null,
        updatedAt: new Date(),
      })
      .where(eq(jobs.id, jobId));

    return { success: true };
  } catch (err) {
    console.error("Failed to cancel job:", err);
    return { error: "Failed to cancel job. Please try again." };
  }
}

export async function rateJob(jobId: string, score: number, comment?: string) {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  if (score < 1 || score > 5) {
    return { error: "Rating must be between 1 and 5." };
  }

  try {
    const [job] = await db
      .select({
        driverId: jobs.driverId,
        mechanicId: jobs.mechanicId,
        status: jobs.status,
      })
      .from(jobs)
      .where(eq(jobs.id, jobId))
      .limit(1);

    if (!job) {
      return { error: "Job not found." };
    }

    if (job.driverId !== session.user.id) {
      return { error: "You are not authorized to rate this job." };
    }

    if (job.status !== "completed") {
      return { error: "You can only rate completed jobs." };
    }

    if (!job.mechanicId) {
      return { error: "No mechanic assigned to this job." };
    }

    // Check for duplicate rating
    const [existing] = await db
      .select({ id: ratings.id })
      .from(ratings)
      .where(
        and(
          eq(ratings.jobId, jobId),
          eq(ratings.ratedById, session.user.id)
        )
      )
      .limit(1);

    if (existing) {
      return { error: "You have already rated this job." };
    }

    await db.insert(ratings).values({
      jobId,
      ratedById: session.user.id,
      ratedUserId: job.mechanicId,
      score,
      comment: comment || null,
    });

    return { success: true };
  } catch (err) {
    console.error("Failed to submit rating:", err);
    return { error: "Failed to submit rating. Please try again." };
  }
}
