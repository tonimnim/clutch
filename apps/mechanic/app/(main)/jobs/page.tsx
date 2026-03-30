import { getJobRequests } from "./actions";
import { JobRequestCard } from "./job-request-card";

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

export default async function JobsPage() {
  const jobRequests = await getJobRequests();

  return (
    <div className="mx-auto max-w-md px-4 pt-6">
      <h1 className="mb-6 text-2xl font-bold text-brand-900">Job Requests</h1>

      {jobRequests.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-center">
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
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-brand-900">
            No requests yet
          </h3>
          <p className="mt-1 text-sm text-neutral-500">
            New job requests from nearby drivers will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {jobRequests.map((job) => (
            <JobRequestCard
              key={job.id}
              job={job}
              issueLabel={issueLabels[job.issueType] ?? job.issueType}
            />
          ))}
        </div>
      )}
    </div>
  );
}
