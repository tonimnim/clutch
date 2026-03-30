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
  ratings,
} from "@clutch/db";
import { redirect } from "next/navigation";

async function getMechanicSession() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "mechanic") redirect("/login");
  return session;
}

export type EarningsPeriod = "week" | "month" | "all";

export async function getEarnings(period: EarningsPeriod = "month") {
  const session = await getMechanicSession();

  // Determine date filter
  let dateFilter;
  const now = new Date();

  if (period === "week") {
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    dateFilter = sql`${jobs.createdAt} >= ${weekAgo}`;
  } else if (period === "month") {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    dateFilter = sql`${jobs.createdAt} >= ${monthStart}`;
  }
  // "all" has no date filter

  // Build where conditions
  const conditions = [
    eq(jobs.mechanicId, session.user.id),
    eq(jobs.status, "completed"),
  ];
  if (dateFilter) {
    conditions.push(dateFilter);
  }

  // Get summary stats
  const [summary] = await db
    .select({
      totalEarnings: sql<number>`coalesce(sum(${jobs.agreedPrice}), 0)::int`,
      totalJobs: sql<number>`count(*)::int`,
    })
    .from(jobs)
    .where(and(...conditions));

  // Get average rating for this period
  const ratingConditions = [eq(ratings.ratedUserId, session.user.id)];
  if (dateFilter) {
    // Re-create date filter for ratings table
    if (period === "week") {
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      ratingConditions.push(sql`${ratings.createdAt} >= ${weekAgo}`);
    } else if (period === "month") {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      ratingConditions.push(sql`${ratings.createdAt} >= ${monthStart}`);
    }
  }

  const [ratingData] = await db
    .select({
      avgRating: sql<number>`coalesce(avg(${ratings.score}), 0)::numeric(3,1)`,
    })
    .from(ratings)
    .where(and(...ratingConditions));

  // Get completed jobs list
  const completedJobs = await db
    .select({
      id: jobs.id,
      issueType: jobs.issueType,
      agreedPrice: jobs.agreedPrice,
      createdAt: jobs.createdAt,
      driverName: users.name,
    })
    .from(jobs)
    .innerJoin(users, eq(users.id, jobs.driverId))
    .where(and(...conditions))
    .orderBy(desc(jobs.createdAt));

  return {
    totalEarnings: summary?.totalEarnings ?? 0,
    totalJobs: summary?.totalJobs ?? 0,
    avgRating: Number(ratingData?.avgRating ?? 0),
    completedJobs,
  };
}
