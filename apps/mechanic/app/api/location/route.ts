import { NextResponse } from "next/server";
import { auth } from "@clutch/auth";
import {
  db,
  eq,
  and,
  inArray,
  jobs,
  mechanicProfiles,
  jobLocations,
} from "@clutch/db";

const ACTIVE_STATUSES = [
  "matched",
  "en_route",
  "arrived",
  "in_progress",
] as const;

/**
 * POST /api/location
 *
 * Receives the mechanic's current GPS coordinates.
 * - Always updates the mechanic's profile (lastLat, lastLng, locationUpdatedAt).
 * - If there is an active job, also inserts a row into jobLocations for
 *   the driver's real-time tracking map.
 *
 * Body: { lat: number, lng: number }
 */
export const POST = auth(async (req) => {
  const session = req.auth;

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "mechanic") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: { lat?: unknown; lng?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const lat = Number(body.lat);
  const lng = Number(body.lng);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { error: "lat and lng must be valid numbers" },
      { status: 400 }
    );
  }

  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return NextResponse.json(
      { error: "lat must be between -90 and 90, lng between -180 and 180" },
      { status: 400 }
    );
  }

  // Update the mechanic's profile location
  const now = new Date();
  await db
    .update(mechanicProfiles)
    .set({
      lastLat: String(lat),
      lastLng: String(lng),
      locationUpdatedAt: now,
    })
    .where(eq(mechanicProfiles.userId, session.user.id));

  // Check for an active job assigned to this mechanic
  const [activeJob] = await db
    .select({ id: jobs.id })
    .from(jobs)
    .where(
      and(
        eq(jobs.mechanicId, session.user.id),
        inArray(jobs.status, [...ACTIVE_STATUSES])
      )
    )
    .orderBy(jobs.createdAt)
    .limit(1);

  if (activeJob) {
    // Insert a breadcrumb location for driver-side tracking
    await db.insert(jobLocations).values({
      jobId: activeJob.id,
      lat: String(lat),
      lng: String(lng),
      recordedAt: now,
    });
  }

  return NextResponse.json({
    ok: true,
    jobTracked: !!activeJob,
    jobId: activeJob?.id ?? null,
  });
});
