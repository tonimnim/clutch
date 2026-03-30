import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@clutch/auth";
import { db, eq, desc } from "@clutch/db";
import { jobs, users } from "@clutch/db";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  matched: "bg-blue-100 text-blue-800",
  en_route: "bg-indigo-100 text-indigo-800",
  arrived: "bg-purple-100 text-purple-800",
  in_progress: "bg-orange-100 text-orange-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-600",
  disputed: "bg-red-100 text-red-800",
};

const ISSUE_LABELS: Record<string, string> = {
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

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

function formatJobDate(date: Date) {
  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function HomePage() {
  const session = await auth();
  if (!session) redirect("/login");

  const driverId = session.user.id;
  const driverName = session.user.name?.split(" ")[0] || "Driver";

  // Fetch active job (not completed or cancelled)
  const activeJobRows = await db
    .select({
      id: jobs.id,
      issueType: jobs.issueType,
      status: jobs.status,
      createdAt: jobs.createdAt,
      mechanicName: users.name,
    })
    .from(jobs)
    .leftJoin(users, eq(jobs.mechanicId, users.id))
    .where(eq(jobs.driverId, driverId))
    .orderBy(desc(jobs.createdAt))
    .limit(10);

  const activeJob = activeJobRows.find(
    (j) => j.status !== "completed" && j.status !== "cancelled"
  );

  // Get last 3 jobs
  const recentJobs = activeJobRows.slice(0, 3);

  return (
    <div className="px-4 pt-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-brand-900">
          Hi, {driverName}
        </h1>
        <p className="text-sm text-neutral-500">{formatDate(new Date())}</p>
      </div>

      {/* Active Job Card */}
      {activeJob && (
        <Link href={`/jobs/${activeJob.id}`}>
          <div className="mb-6 rounded-2xl border border-brand-200 bg-brand-50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                Active Job
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[activeJob.status] || "bg-gray-100 text-gray-600"}`}
              >
                {activeJob.status.replace("_", " ")}
              </span>
            </div>
            <p className="font-semibold text-brand-900">
              {ISSUE_LABELS[activeJob.issueType] || activeJob.issueType}
            </p>
            {activeJob.mechanicName && (
              <p className="mt-1 text-sm text-brand-700">
                Mechanic: {activeJob.mechanicName}
              </p>
            )}
            <p className="mt-2 text-xs text-brand-500">Tap to view details</p>
          </div>
        </Link>
      )}

      {/* Request Help Button */}
      <Link href="/request">
        <div className="mb-8 flex items-center gap-4 rounded-2xl bg-brand-500 p-5 text-white shadow-lg shadow-brand-500/25 transition-transform active:scale-[0.98]">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15.6 2.7a10 10 0 1 0 5.7 5.7" />
              <circle cx="12" cy="12" r="2" />
              <path d="M13.4 10.6 19 5" />
            </svg>
          </div>
          <div>
            <p className="text-lg font-bold">Request Help</p>
            <p className="text-sm text-white/80">
              Get a mechanic to your location
            </p>
          </div>
          <svg
            className="ml-auto"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </Link>

      {/* Recent Jobs */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-brand-900">Recent Jobs</h2>
          {recentJobs.length > 0 && (
            <Link
              href="/activity"
              className="text-sm font-medium text-brand-500"
            >
              See all
            </Link>
          )}
        </div>

        {recentJobs.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#5E5D59"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <p className="text-sm text-neutral-500">
              No jobs yet. Request help when you need it!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentJobs.map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`}>
                <div className="rounded-2xl border border-gray-200 bg-white p-4 transition-colors active:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-brand-900">
                        {ISSUE_LABELS[job.issueType] || job.issueType}
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        {formatJobDate(job.createdAt)}
                        {job.mechanicName && ` - ${job.mechanicName}`}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[job.status] || "bg-gray-100 text-gray-600"}`}
                    >
                      {job.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
