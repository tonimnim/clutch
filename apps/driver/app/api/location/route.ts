import { NextResponse } from "next/server";
import { auth } from "@clutch/auth";
import { db, eq, and, inArray, jobs } from "@clutch/db";

const ACTIVE_STATUSES = [
  "pending",
  "matched",
  "en_route",
  "arrived",
  "in_progress",
] as const;

/**
 * POST /api/location
 *
 * Receives the driver's current GPS coordinates and updates the pickup
 * location on their active job (if one exists).
 *
 * Body: { lat: number, lng: number }
 */
export const POST = auth(async (req) => {
  const session = req.auth;

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "driver") {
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

  // Find the most recent active job for this driver
  const [activeJob] = await db
    .select({ id: jobs.id })
    .from(jobs)
    .where(
      and(
        eq(jobs.driverId, session.user.id),
        inArray(jobs.status, [...ACTIVE_STATUSES])
      )
    )
    .orderBy(jobs.createdAt)
    .limit(1);

  if (activeJob) {
    await db
      .update(jobs)
      .set({
        pickupLat: String(lat),
        pickupLng: String(lng),
        updatedAt: new Date(),
      })
      .where(eq(jobs.id, activeJob.id));
  }

  return NextResponse.json({
    ok: true,
    jobUpdated: !!activeJob,
    jobId: activeJob?.id ?? null,
  });
});
