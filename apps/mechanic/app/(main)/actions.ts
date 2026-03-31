"use server";

import { auth } from "@clutch/auth";
import { cached } from "@clutch/cache";
import {
  db,
  eq,
  and,
  desc,
  sql,
  inArray,
  mechanicProfiles,
  jobs,
  users,
  ratings,
} from "@clutch/db";
import { redirect } from "next/navigation";

async function getMechanicSession() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "mechanic") redirect("/login");
  return session;
}

export async function toggleOnline(
  isOnline: boolean,
  lat?: number,
  lng?: number
) {
  const session = await getMechanicSession();

  const updateData: Record<string, unknown> = { isOnline };
  if (lat !== undefined && lng !== undefined) {
    updateData.lastLat = String(lat);
    updateData.lastLng = String(lng);
    updateData.locationUpdatedAt = new Date();
  }

  await db
    .update(mechanicProfiles)
    .set(updateData)
    .where(eq(mechanicProfiles.userId, session.user.id));

  return { success: true };
}

export async function getDashboardData() {
  const session = await getMechanicSession();

  // Get mechanic profile
  const [profile] = await db
    .select()
    .from(mechanicProfiles)
    .where(eq(mechanicProfiles.userId, session.user.id))
    .limit(1);

  if (!profile) {
    // Auto-create profile for legacy signups that didn't create one
    const [newProfile] = await db
      .insert(mechanicProfiles)
      .values({ userId: session.user.id })
      .returning();
    if (!newProfile) redirect("/login");
    // Re-fetch to get full profile
    return getDashboardData();
  }

  // Get active job (accepted, en_route, arrived, in_progress)
  const [activeJob] = await db
    .select({
      id: jobs.id,
      issueType: jobs.issueType,
      description: jobs.description,
      pickupAddress: jobs.pickupAddress,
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
        inArray(jobs.status, ['accepted', 'en_route', 'arrived', 'in_progress'])
      )
    )
    .orderBy(desc(jobs.updatedAt))
    .limit(1);

  // Get today's stats
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayStats = await db
    .select({
      jobCount: sql<number>`count(*)::int`,
    })
    .from(jobs)
    .where(
      and(
        eq(jobs.mechanicId, session.user.id),
        eq(jobs.status, "completed"),
        sql`${jobs.createdAt} >= ${todayStart}`
      )
    );

  // Get today's incoming request count (pending/accepted jobs created today)
  const [todayRequestsRow] = await db
    .select({
      count: sql<number>`count(*)::int`,
    })
    .from(jobs)
    .where(
      and(
        eq(jobs.mechanicId, session.user.id),
        eq(jobs.status, "pending"),
        sql`${jobs.createdAt} >= ${todayStart}`
      )
    );

  // Get recent pending requests (jobs assigned to this mechanic awaiting acceptance)
  const recentRequests = await db
    .select({
      id: jobs.id,
      issueType: jobs.issueType,
      description: jobs.description,
      pickupAddress: jobs.pickupAddress,
      status: jobs.status,
      createdAt: jobs.createdAt,
      driverName: users.name,
    })
    .from(jobs)
    .innerJoin(users, eq(users.id, jobs.driverId))
    .where(
      and(
        eq(jobs.mechanicId, session.user.id),
        eq(jobs.status, "pending")
      )
    )
    .orderBy(desc(jobs.createdAt))
    .limit(3);

  // Get average rating (cached for 5 minutes — ratings change infrequently)
  const avgRating = await cached(
    `mechanic:${profile.id}:rating`,
    300,
    async () => {
      const [ratingData] = await db
        .select({
          avgScore: sql<number>`coalesce(avg(${ratings.score}), 0)::numeric(3,1)`,
        })
        .from(ratings)
        .where(eq(ratings.ratedUserId, session.user.id));
      return ratingData?.avgScore ?? 0;
    }
  );

  return {
    profile,
    userName: session.user.name,
    activeJob,
    todayJobs: todayStats[0]?.jobCount ?? 0,
    todayRequests: todayRequestsRow?.count ?? 0,
    rating: Number(avgRating ?? profile.ratingAvg ?? 0),
    recentRequests,
  };
}
