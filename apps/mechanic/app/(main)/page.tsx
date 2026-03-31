import { getDashboardData } from "./actions";
import { OnlineToggle } from "./online-toggle";
import Link from "next/link";

const issueLabels: Record<string, string> = {
  tyre: "Tyre",
  battery: "Battery",
  engine: "Engine",
  tow: "Tow",
  electrical: "Electrical",
  bodywork: "Bodywork",
  gearbox: "Gearbox",
  ac: "A/C",
  diagnostics: "Diagnostics",
  brakes: "Brakes",
  oil_change: "Oil Change",
  suspension: "Suspension",
  other: "Other",
};

const statusLabels: Record<string, string> = {
  accepted: "Accepted",
  en_route: "En Route",
  arrived: "Arrived",
  in_progress: "In Progress",
};

const statusColors: Record<string, string> = {
  accepted: "bg-amber-100 text-amber-700",
  en_route: "bg-blue-100 text-blue-700",
  arrived: "bg-purple-100 text-purple-700",
  in_progress: "bg-brand-100 text-brand-700",
};

function timeAgo(date: Date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  const {
    profile,
    userName,
    activeJob,
    todayJobs,
    todayRequests,
    rating,
    recentRequests,
  } = data;

  const subscriptionExpired =
    profile.subscriptionStatus !== "active" ||
    (profile.subscriptionExpiresAt &&
      new Date(profile.subscriptionExpiresAt) < new Date());

  return (
    <div className="mx-auto max-w-md px-4 pt-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-900">
            Hi, {userName?.split(" ")[0]}
          </h1>
          <p className="text-sm text-neutral-500">
            {profile.isOnline ? "You're online" : "You're offline"}
          </p>
        </div>
        <OnlineToggle initialOnline={profile.isOnline} />
      </div>

      {/* Subscription Banner */}
      {subscriptionExpired && (
        <Link
          href="/subscription"
          className="mb-4 flex items-center gap-3 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#d97706"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-800">
              Subscription inactive
            </p>
            <p className="text-xs text-amber-600">
              Subscribe for $2/month to go online and receive jobs
            </p>
          </div>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#d97706"
            strokeWidth="2"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
      )}

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4">
          <p className="text-xs text-neutral-500">Today's Jobs</p>
          <p className="mt-1 text-2xl font-bold text-brand-900">{todayJobs}</p>
        </div>
        <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4">
          <p className="text-xs text-neutral-500">Requests Today</p>
          <p className="mt-1 text-2xl font-bold text-brand-900">{todayRequests}</p>
        </div>
        <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4">
          <p className="text-xs text-neutral-500">Rating</p>
          <div className="mt-1 flex items-baseline gap-1">
            <p className="text-2xl font-bold text-brand-900">
              {Number(rating).toFixed(1)}
            </p>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="#f59e0b"
              stroke="none"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
        </div>
      </div>

      {/* Active Job */}
      {activeJob && (
        <div className="mb-6">
          <h2 className="mb-3 text-sm font-semibold text-brand-900">
            Active Job
          </h2>
          <Link
            href={`/jobs/${activeJob.id}`}
            className="block rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-brand-900">
                  {issueLabels[activeJob.issueType] ?? activeJob.issueType}
                </p>
                <p className="mt-0.5 text-sm text-neutral-500">
                  {activeJob.driverName}
                </p>
                {activeJob.pickupAddress && (
                  <p className="mt-1 text-xs text-neutral-500 line-clamp-1">
                    {activeJob.pickupAddress}
                  </p>
                )}
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  statusColors[activeJob.status] ?? "bg-gray-100 text-gray-600"
                }`}
              >
                {statusLabels[activeJob.status] ?? activeJob.status}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-neutral-500">
                {timeAgo(activeJob.createdAt)}
              </span>
              <span className="text-sm font-semibold text-brand-500">
                View details
              </span>
            </div>
          </Link>
        </div>
      )}

      {/* Recent Requests */}
      {recentRequests.length > 0 && (
        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-brand-900">
              Incoming Requests
            </h2>
            <Link
              href="/jobs"
              className="text-xs font-medium text-brand-500"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {recentRequests.map((req) => (
              <Link
                key={req.id}
                href={`/jobs/${req.id}`}
                className="block rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-brand-900">
                      {issueLabels[req.issueType] ?? req.issueType}
                    </p>
                    <p className="mt-0.5 text-sm text-neutral-500">
                      {req.driverName}
                    </p>
                  </div>
                  <span className="text-xs text-neutral-500">
                    {timeAgo(req.createdAt)}
                  </span>
                </div>
                {req.pickupAddress && (
                  <p className="mt-1 text-xs text-neutral-500 line-clamp-1">
                    {req.pickupAddress}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Empty state when offline and no active jobs */}
      {!profile.isOnline && !activeJob && recentRequests.length === 0 && (
        <div className="mt-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#9ca3af"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-brand-900">
            You're offline
          </h3>
          <p className="mt-1 text-sm text-neutral-500">
            Go online to start receiving job requests from drivers nearby.
          </p>
        </div>
      )}
    </div>
  );
}
