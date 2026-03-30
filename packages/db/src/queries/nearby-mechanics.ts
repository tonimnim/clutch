import { db } from "../client";
import { mechanicProfiles, users } from "../schema";
import { eq, and, sql } from "drizzle-orm";

export type NearbyMechanic = {
  id: string;
  userId: string;
  name: string;
  phone: string;
  avatarUrl: string | null;
  mechanicType: "individual" | "garage";
  businessName: string | null;
  specializations: string[] | null;
  carBrands: string[] | null;
  ratingAvg: string | null;
  totalJobs: number;
  distanceKm: number;
};

/**
 * Find nearby mechanics who are online, have an active subscription,
 * and are verified. Results sorted by distance (ascending), limited to 20.
 *
 * Uses the Haversine formula to calculate great-circle distance in kilometers.
 */
export async function findNearbyMechanics(
  lat: number,
  lng: number,
  radiusKm: number = 20
): Promise<NearbyMechanic[]> {
  const distanceSql = sql<number>`(
    6371 * acos(
      cos(radians(${lat}))
      * cos(radians(${mechanicProfiles.lastLat}))
      * cos(radians(${mechanicProfiles.lastLng}) - radians(${lng}))
      + sin(radians(${lat}))
      * sin(radians(${mechanicProfiles.lastLat}))
    )
  )`;

  const results = await db
    .select({
      id: mechanicProfiles.id,
      userId: mechanicProfiles.userId,
      name: users.name,
      phone: users.phone,
      avatarUrl: users.avatarUrl,
      mechanicType: mechanicProfiles.mechanicType,
      businessName: mechanicProfiles.businessName,
      specializations: mechanicProfiles.specializations,
      carBrands: mechanicProfiles.carBrands,
      ratingAvg: mechanicProfiles.ratingAvg,
      totalJobs: mechanicProfiles.totalJobs,
      distanceKm: distanceSql.as("distance_km"),
    })
    .from(mechanicProfiles)
    .innerJoin(users, eq(mechanicProfiles.userId, users.id))
    .where(
      and(
        eq(mechanicProfiles.isOnline, true),
        eq(mechanicProfiles.subscriptionStatus, "active"),
        eq(mechanicProfiles.verificationStatus, "verified"),
        sql`${mechanicProfiles.lastLat} IS NOT NULL`,
        sql`${mechanicProfiles.lastLng} IS NOT NULL`,
        sql`${distanceSql} <= ${radiusKm}`
      )
    )
    .orderBy(sql`distance_km`)
    .limit(20);

  return results.map((r) => ({
    ...r,
    distanceKm: Number(r.distanceKm),
  }));
}
