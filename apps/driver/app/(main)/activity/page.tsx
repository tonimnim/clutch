import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@clutch/auth";
import { db, eq, desc } from "@clutch/db";
import { jobs, users } from "@clutch/db";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  accepted: "bg-blue-100 text-blue-800",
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

function formatJobDate(date: Date) {
  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function ActivityPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const driverId = session.user.id;

  const allJobs = await db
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
    .orderBy(desc(jobs.createdAt));

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-br from-brand-50 via-white to-emerald-50" />
      <div className="relative px-4 pt-6">
      <h1 className="mb-6 text-2xl font-bold text-brand-900">Activity</h1>

      {allJobs.length === 0 ? (
        <div className="rounded-2xl border border-white/20 bg-white/70 p-8 text-center shadow-sm backdrop-blur-lg">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
            <svg
              width="28"
              height="28"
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
          <p className="mb-1 font-semibold text-brand-900">No jobs yet</p>
          <p className="text-sm text-neutral-500">
            Your job history will appear here.
          </p>
          <Link
            href="/request"
            className="mt-4 inline-block rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Request Help
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {allJobs.map((job) => (
            <Link key={job.id} href={`/jobs/${job.id}`}>
              <div className="rounded-2xl border border-white/20 bg-white/70 p-4 shadow-sm backdrop-blur-lg transition-colors active:bg-white/90">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-brand-900">
                        {ISSUE_LABELS[job.issueType] || job.issueType}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[job.status] || "bg-gray-100 text-gray-600"}`}
                      >
                        {job.status === "accepted"
                          ? "Accepted"
                          : job.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">
                      {formatJobDate(job.createdAt)}
                    </p>
                    {job.mechanicName && (
                      <p className="mt-0.5 text-xs text-neutral-500">
                        Mechanic: {job.mechanicName}
                      </p>
                    )}
                  </div>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#5E5D59"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-1 shrink-0"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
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
