import { getEarnings, type EarningsPeriod } from "./actions";
import { EarningsFilter } from "./earnings-filter";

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

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function EarningsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const params = await searchParams;
  const period = (params.period ?? "month") as EarningsPeriod;
  const data = await getEarnings(period);

  return (
    <div className="mx-auto max-w-md px-4 pt-6">
      <h1 className="mb-6 text-2xl font-bold text-brand-900">Earnings</h1>

      {/* Period Filter */}
      <EarningsFilter currentPeriod={period} />

      {/* Summary Stats */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-xs text-neutral-500">Total Earned</p>
          <p className="mt-1 text-2xl font-bold text-brand-900">
            ${data.totalEarnings}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-xs text-neutral-500">Jobs Done</p>
          <p className="mt-1 text-2xl font-bold text-brand-900">
            {data.totalJobs}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-xs text-neutral-500">Avg Rating</p>
          <div className="mt-1 flex items-baseline gap-1">
            <p className="text-2xl font-bold text-brand-900">
              {data.avgRating > 0 ? data.avgRating.toFixed(1) : "--"}
            </p>
            {data.avgRating > 0 && (
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="#f59e0b"
                stroke="none"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Job History */}
      <h2 className="mb-3 text-sm font-semibold text-brand-900">
        Completed Jobs
      </h2>

      {data.completedJobs.length === 0 ? (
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
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-brand-900">
            No completed jobs
          </h3>
          <p className="mt-1 text-sm text-neutral-500">
            Completed jobs and their earnings will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {data.completedJobs.map((job) => (
            <div
              key={job.id}
              className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
            >
              <div className="flex-1">
                <p className="font-medium text-brand-900">
                  {issueLabels[job.issueType] ?? job.issueType}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  {job.driverName} &middot; {formatDate(job.createdAt)}
                </p>
              </div>
              <p className="text-lg font-bold text-brand-600">
                {job.agreedPrice ? `$${job.agreedPrice}` : "--"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
