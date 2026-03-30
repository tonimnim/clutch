"use server";

import { auth } from "@clutch/auth";
import { db, eq, and } from "@clutch/db";
import { jobs, users, mechanicProfiles, ratings } from "@clutch/db";

export async function getJob(jobId: string) {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  try {
    const [jobRow] = await db
      .select({
        id: jobs.id,
        issueType: jobs.issueType,
        description: jobs.description,
        status: jobs.status,
        agreedPrice: jobs.agreedPrice,
        pickupAddress: jobs.pickupAddress,
        pickupLat: jobs.pickupLat,
        pickupLng: jobs.pickupLng,
        createdAt: jobs.createdAt,
        mechanicId: jobs.mechanicId,
        driverId: jobs.driverId,
      })
      .from(jobs)
      .where(eq(jobs.id, jobId))
      .limit(1);

    if (!jobRow) {
      return { error: "Job not found." };
    }

    if (jobRow.driverId !== session.user.id) {
      return { error: "You are not authorized to view this job." };
    }

    // Get mechanic info if assigned
    let mechanic = null;
    if (jobRow.mechanicId) {
      const [mechanicUser] = await db
        .select({
          id: users.id,
          name: users.name,
          phone: users.phone,
          avatarUrl: users.avatarUrl,
        })
        .from(users)
        .where(eq(users.id, jobRow.mechanicId))
        .limit(1);

      if (mechanicUser) {
        const [profile] = await db
          .select({
            ratingAvg: mechanicProfiles.ratingAvg,
            totalJobs: mechanicProfiles.totalJobs,
          })
          .from(mechanicProfiles)
          .where(eq(mechanicProfiles.userId, jobRow.mechanicId))
          .limit(1);

        mechanic = {
          id: mechanicUser.id,
          name: mechanicUser.name,
          phone: mechanicUser.phone,
          avatarUrl: mechanicUser.avatarUrl,
          ratingAvg: profile?.ratingAvg ?? null,
          totalJobs: profile?.totalJobs ?? 0,
        };
      }
    }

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
        id: jobRow.id,
        issueType: jobRow.issueType,
        description: jobRow.description,
        status: jobRow.status,
        agreedPrice: jobRow.agreedPrice,
        pickupAddress: jobRow.pickupAddress,
        pickupLat: jobRow.pickupLat,
        pickupLng: jobRow.pickupLng,
        createdAt: jobRow.createdAt.toISOString(),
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
