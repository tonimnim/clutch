import { sql } from "drizzle-orm";
import { db } from "../client";
import { users, mechanicProfiles } from "../schema";

export type NearbyMechanic = {
  userId: string;
  name: string;
  phone: string;
  avatarUrl: string | null;
  profileId: string;
  mechanicType: "individual" | "garage";
  businessName: string | null;
  specializations: string[] | null;
  carBrands: string[] | null;
  ratingAvg: string | null;
  totalJobs: number;
  lastLat: string | null;
  lastLng: string | null;
  distanceKm: number;
};

/**
 * Find nearby mechanics who are online, have an active subscription,
 * and are verified. Results sorted by distance (ascending), limited to 20.
 *
 * Uses PostGIS ST_DWithin for efficient index-based radius filtering and
 * ST_DistanceSphere for accurate great-circle distance calculation.
 *
 * Optional filters:
 * - issueType: only return mechanics whose specializations include this value
 * - carBrand: only return mechanics whose car_brands include this value
 */
export async function findNearbyMechanics(
  lat: number,
  lng: number,
  options?: {
    radiusKm?: number;
    issueType?: string;
    carBrand?: string;
  }
) {
  const radiusKm = options?.radiusKm ?? 20;
  const radiusMeters = radiusKm * 1000;
  const issueType = options?.issueType;
  const carBrand = options?.carBrand;

  const result = await db.execute(sql`
    SELECT
      u.id as "userId",
      u.name,
      u.phone,
      u.avatar_url as "avatarUrl",
      mp.id as "profileId",
      mp.mechanic_type as "mechanicType",
      mp.business_name as "businessName",
      mp.specializations,
      mp.car_brands as "carBrands",
      mp.rating_avg as "ratingAvg",
      mp.total_jobs as "totalJobs",
      mp.last_lat as "lastLat",
      mp.last_lng as "lastLng",
      ST_DistanceSphere(
        ST_MakePoint(CAST(mp.last_lng AS float8), CAST(mp.last_lat AS float8)),
        ST_MakePoint(${lng}, ${lat})
      ) / 1000.0 as "distanceKm"
    FROM mechanic_profiles mp
    INNER JOIN users u ON u.id = mp.user_id
    WHERE mp.is_online = true
      AND mp.verification_status = 'verified'
      AND mp.subscription_status = 'active'
      AND mp.last_lat IS NOT NULL
      AND mp.last_lng IS NOT NULL
      AND ST_DWithin(
        ST_MakePoint(CAST(mp.last_lng AS float8), CAST(mp.last_lat AS float8))::geography,
        ST_MakePoint(${lng}, ${lat})::geography,
        ${radiusMeters}
      )
      ${issueType ? sql`AND ${issueType} = ANY(mp.specializations)` : sql``}
      ${carBrand ? sql`AND ${carBrand} = ANY(mp.car_brands)` : sql``}
    ORDER BY "distanceKm" ASC
    LIMIT 20
  `);

  return result.rows;
}
