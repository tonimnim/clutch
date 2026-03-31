import Link from "next/link";
import { getProfile, signOutAction } from "./actions";

function VerificationBadge({
  status,
}: {
  status: "pending" | "verified" | "suspended";
}) {
  const styles = {
    pending: "bg-yellow-100 text-yellow-800",
    verified: "bg-green-100 text-green-800",
    suspended: "bg-red-100 text-red-800",
  };

  const labels = {
    pending: "Pending Verification",
    verified: "Verified",
    suspended: "Suspended",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function SubscriptionBadge({
  status,
}: {
  status: "active" | "inactive" | "expired";
}) {
  const styles = {
    active: "bg-green-100 text-green-800",
    inactive: "bg-gray-100 text-gray-600",
    expired: "bg-red-100 text-red-800",
  };

  const labels = {
    active: "Active",
    inactive: "Inactive",
    expired: "Expired",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function Chip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-800">
      {label}
    </span>
  );
}

export default async function ProfilePage() {
  const { user, profile } = await getProfile();

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const ratingDisplay = profile?.ratingAvg
    ? Number(profile.ratingAvg).toFixed(1)
    : "N/A";

  const expiryDate = profile?.subscriptionExpiresAt
    ? new Date(profile.subscriptionExpiresAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <div className="min-h-svh bg-gray-50 pb-8">
      {/* Header */}
      <div className="bg-brand-500 px-4 pb-16 pt-12">
        <h1 className="text-lg font-bold text-white">My Profile</h1>
      </div>

      {/* Profile Card */}
      <div className="relative -mt-12 px-4">
        <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-6">
          {/* Avatar + Info */}
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-500">
              <span className="text-xl font-bold text-white">{initials}</span>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-lg font-bold text-brand-900">
                {user.name}
              </h2>
              <p className="truncate text-sm text-neutral-500">{user.email}</p>
              <p className="truncate text-sm text-neutral-500">{user.phone}</p>
            </div>
          </div>

          {/* Type + Verification Status */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-800">
              {profile?.mechanicType === "garage" ? "Garage" : "Individual"}
            </span>
            <VerificationBadge
              status={
                (profile?.verificationStatus as
                  | "pending"
                  | "verified"
                  | "suspended") ?? "pending"
              }
            />
          </div>

          {/* Business Info (garage only) */}
          {profile?.mechanicType === "garage" && profile.businessName && (
            <div className="mt-3 rounded-xl bg-gray-50 p-3">
              <p className="text-xs font-medium uppercase text-neutral-500">Business</p>
              <p className="text-sm font-semibold text-brand-900">{profile.businessName}</p>
              {profile.businessAddress && (
                <p className="mt-0.5 text-xs text-neutral-500">{profile.businessAddress}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Specializations */}
      <div className="mt-4 px-4">
        <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4">
          <h3 className="mb-3 text-sm font-semibold text-brand-900">
            Specializations
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile?.specializations && profile.specializations.length > 0 ? (
              profile.specializations.map((s) => (
                <Chip key={s} label={s ?? ""} />
              ))
            ) : (
              <p className="text-sm text-neutral-500">
                No specializations set yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Car Brands */}
      <div className="mt-4 px-4">
        <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4">
          <h3 className="mb-3 text-sm font-semibold text-brand-900">
            Car Brands
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile?.carBrands && profile.carBrands.length > 0 ? (
              profile.carBrands.map((b) => <Chip key={b} label={b ?? ""} />)
            ) : (
              <p className="text-sm text-neutral-500">
                No car brands set yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-4 px-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4 text-center">
            <p className="text-2xl font-bold text-brand-900">{ratingDisplay}</p>
            <p className="text-xs text-neutral-500">Rating</p>
          </div>
          <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4 text-center">
            <p className="text-2xl font-bold text-brand-900">
              {profile?.totalJobs ?? 0}
            </p>
            <p className="text-xs text-neutral-500">Total Jobs</p>
          </div>
        </div>
      </div>

      {/* Subscription Status */}
      <div className="mt-4 px-4">
        <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-brand-900">
                Subscription
              </h3>
              {expiryDate && (
                <p className="mt-1 text-xs text-neutral-500">
                  Expires: {expiryDate}
                </p>
              )}
            </div>
            <SubscriptionBadge
              status={
                (profile?.subscriptionStatus as
                  | "active"
                  | "inactive"
                  | "expired") ?? "inactive"
              }
            />
          </div>
        </div>
      </div>

      {/* Action Links */}
      <div className="mt-4 px-4">
        <div className="space-y-2">
          <Link
            href="/profile/edit"
            className="flex w-full items-center justify-between rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 px-4 py-4 transition-colors active:bg-white/80"
          >
            <span className="text-sm font-medium text-brand-900">
              Edit Profile
            </span>
            <svg
              className="h-5 w-5 text-neutral-500"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.25 4.5l7.5 7.5-7.5 7.5"
              />
            </svg>
          </Link>

          <Link
            href="/subscription"
            className="flex w-full items-center justify-between rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 px-4 py-4 transition-colors active:bg-white/80"
          >
            <span className="text-sm font-medium text-brand-900">
              Manage Subscription
            </span>
            <svg
              className="h-5 w-5 text-neutral-500"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.25 4.5l7.5 7.5-7.5 7.5"
              />
            </svg>
          </Link>

          <form action={signOutAction}>
            <button
              type="submit"
              className="flex w-full items-center justify-between rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 px-4 py-4 transition-colors active:bg-white/80"
            >
              <span className="text-sm font-medium text-red-600">
                Sign Out
              </span>
              <svg
                className="h-5 w-5 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
                />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
