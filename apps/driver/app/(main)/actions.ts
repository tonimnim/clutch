"use server";

import { auth } from "@clutch/auth";
import { db, eq, findNearbyMechanics } from "@clutch/db";
import { users, driverVehicles } from "@clutch/db";

function estimateArrival(distanceKm: number): string {
  const minutes = Math.max(5, Math.round((distanceKm / 30) * 60));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMin = minutes % 60;
  return remainingMin > 0 ? `${hours}h ${remainingMin}m` : `${hours}h`;
}

export type NearbyMechanicResult = {
  id: string;
  userId: string;
  name: string;
  avatarUrl: string | null;
  ratingAvg: string | null;
  totalJobs: number;
  specializations: string[] | null;
  carBrands: string[] | null;
  distance: number;
  estimatedArrival: string;
};

export async function getNearbyMechanics(params: {
  lat: number;
  lng: number;
  issueType?: string;
  carBrand?: string;
}): Promise<{ mechanics?: NearbyMechanicResult[]; error?: string }> {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  try {
    const nearbyRows = await findNearbyMechanics(params.lat, params.lng, {
      issueType: params.issueType,
      carBrand: params.carBrand,
    });

    const mechanics: NearbyMechanicResult[] = (nearbyRows as any[]).map((m) => {
      const distanceKm = Math.round(Number(m.distanceKm) * 10) / 10;
      return {
        id: m.profileId as string,
        userId: m.userId as string,
        name: m.name as string,
        avatarUrl: m.avatarUrl as string | null,
        ratingAvg: m.ratingAvg as string | null,
        totalJobs: m.totalJobs as number,
        specializations: m.specializations as string[] | null,
        carBrands: m.carBrands as string[] | null,
        distance: distanceKm,
        estimatedArrival: estimateArrival(distanceKm),
      };
    });

    return { mechanics };
  } catch (err) {
    console.error("Failed to fetch nearby mechanics:", err);
    return { error: "Failed to find mechanics. Please try again." };
  }
}

export type DriverProfile = {
  firstName: string;
  fullName: string;
  vehicles: { id: string; make: string; model: string; year: number | null }[];
};

export async function getDriverProfile(): Promise<{
  profile?: DriverProfile;
  error?: string;
}> {
  const session = await auth();
  if (!session?.user) {
    return { error: "You must be signed in." };
  }

  try {
    const [user] = await db
      .select({ name: users.name })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    const vehicleRows = await db
      .select({
        id: driverVehicles.id,
        make: driverVehicles.make,
        model: driverVehicles.model,
        year: driverVehicles.year,
      })
      .from(driverVehicles)
      .where(eq(driverVehicles.driverId, session.user.id));

    const fullName = user?.name ?? session.user.name ?? "Driver";
    const firstName = fullName.split(" ")[0];

    return {
      profile: {
        firstName,
        fullName,
        vehicles: vehicleRows,
      },
    };
  } catch (err) {
    console.error("Failed to fetch driver profile:", err);
    return { error: "Failed to load profile." };
  }
}
