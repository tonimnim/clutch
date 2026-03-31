import Link from "next/link";
import { getDriverProfile, signOutAction } from "./actions";
import { setDefaultVehicle, deleteVehicle } from "./vehicles/actions";
import { VehicleCard } from "./vehicle-card";

export default async function ProfilePage() {
  const { profile, vehicles, totalJobs, avgRating } = await getDriverProfile();

  const initials = profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-svh bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-brand-500 to-brand-600 px-4 pb-16 pt-12">
        <h1 className="text-lg font-bold text-white">My Profile</h1>
      </div>

      {/* Profile Card */}
      <div className="px-4 -mt-12">
        <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-6 shadow-sm">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-100">
              <span className="text-xl font-bold text-brand-700">{initials}</span>
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-brand-900">
                {profile.name}
              </h2>
              <p className="truncate text-sm text-neutral-500">{profile.email}</p>
              <p className="truncate text-sm text-neutral-500">{profile.phone}</p>
            </div>
          </div>

          <Link
            href="/profile/edit"
            className="mt-4 block w-full rounded-xl border border-gray-200 px-4 py-2.5 text-center text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50"
          >
            Edit Profile
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-4 px-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4 shadow-sm">
            <p className="text-2xl font-bold text-brand-900">{totalJobs}</p>
            <p className="text-xs text-neutral-500">Total Jobs</p>
          </div>
          <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4 shadow-sm">
            <p className="text-2xl font-bold text-brand-900">
              {avgRating !== null ? avgRating.toFixed(1) : "--"}
            </p>
            <p className="text-xs text-neutral-500">Avg Rating Given</p>
          </div>
        </div>
      </div>

      {/* My Vehicles */}
      <div className="mt-6 px-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-brand-900">My Vehicles</h3>
          <Link
            href="/profile/vehicles/new"
            className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-600"
          >
            + Add Vehicle
          </Link>
        </div>

        {vehicles.length === 0 ? (
          <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-6 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 border border-brand-100">
              <svg className="h-7 w-7 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0H21M3.375 14.25h3.75L8.25 9.75h7.5l1.125 4.5h3.75" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-brand-900 mb-1">No vehicles added yet</p>
            <p className="text-xs text-neutral-500 mb-4">Add your vehicle to get matched with the right mechanic</p>
            <Link
              href="/profile/vehicles/new"
              className="inline-block rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
            >
              Add Your Vehicle
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                setDefaultVehicle={setDefaultVehicle}
                deleteVehicle={deleteVehicle}
              />
            ))}
          </div>
        )}
      </div>

      {/* Sign Out */}
      <div className="mt-6 px-4">
        <form action={signOutAction}>
          <button
            type="submit"
            className="w-full rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 px-4 py-3.5 text-center text-sm font-semibold text-red-500 shadow-sm transition-colors hover:bg-red-50"
          >
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );
}
