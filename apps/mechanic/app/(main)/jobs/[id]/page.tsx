"use client";

import { useEffect, useState, useTransition } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  getJobDetail,
  updateJobStatus,
  setAgreedPrice,
  cancelJob,
} from "../actions";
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

const statusSteps = [
  { key: "en_route", label: "En Route" },
  { key: "arrived", label: "Arrived" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

type JobDetail = NonNullable<Awaited<ReturnType<typeof getJobDetail>>>;

export default function ActiveJobPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as string;

  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [showPriceInput, setShowPriceInput] = useState(false);
  const [price, setPrice] = useState("");
  const [showCancelInput, setShowCancelInput] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    loadJob();
  }, [jobId]);

  async function loadJob() {
    setLoading(true);
    const data = await getJobDetail(jobId);
    setJob(data);
    setLoading(false);
  }

  function getNextStatus(): "arrived" | "in_progress" | "completed" | null {
    if (!job) return null;
    switch (job.status) {
      case "en_route":
        return "arrived";
      case "arrived":
        return "in_progress";
      case "in_progress":
        return "completed";
      default:
        return null;
    }
  }

  function getNextButtonLabel(): string {
    switch (getNextStatus()) {
      case "arrived":
        return "I've Arrived";
      case "in_progress":
        return "Start Work";
      case "completed":
        return "Complete Job";
      default:
        return "";
    }
  }

  function handleProgress() {
    const nextStatus = getNextStatus();
    if (!nextStatus || !job) return;

    // If completing and no agreed price, show price input
    if (nextStatus === "completed" && !job.agreedPrice) {
      setShowPriceInput(true);
      return;
    }

    setError(null);
    startTransition(async () => {
      const result = await updateJobStatus(jobId, nextStatus);
      if (result.error) {
        setError(result.error);
      } else {
        await loadJob();
      }
    });
  }

  function handleSetPrice() {
    const priceNum = parseInt(price, 10);
    if (!priceNum || priceNum <= 0) {
      setError("Please enter a valid price");
      return;
    }

    setError(null);
    startTransition(async () => {
      const result = await setAgreedPrice(jobId, priceNum);
      if (result.error) {
        setError(result.error);
      } else {
        setShowPriceInput(false);
        // Now complete the job
        const completeResult = await updateJobStatus(jobId, "completed");
        if (completeResult.error) {
          setError(completeResult.error);
        }
        await loadJob();
      }
    });
  }

  function handleCancel() {
    if (!showCancelInput) {
      setShowCancelInput(true);
      return;
    }
    if (!cancelReason.trim()) {
      setError("Please provide a reason for cancellation");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await cancelJob(jobId, cancelReason);
      if (result.error) {
        setError(result.error);
      } else {
        router.push("/jobs");
      }
    });
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-md px-4 pt-6">
        <div className="mt-12 flex flex-col items-center text-center">
          <h3 className="text-lg font-semibold text-brand-900">
            Job not found
          </h3>
          <p className="mt-1 text-sm text-neutral-500">
            This job may have been cancelled or doesn't exist.
          </p>
          <Link
            href="/jobs"
            className="mt-4 rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  const isActive = ["en_route", "arrived", "in_progress"].includes(job.status);
  const isCompleted = job.status === "completed";
  const isCancelled = job.status === "cancelled";
  const nextStatus = getNextStatus();

  const currentStepIndex = statusSteps.findIndex((s) => s.key === job.status);

  return (
    <div className="mx-auto max-w-md px-4 pt-6 pb-8">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-1 text-sm text-neutral-500"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back
      </button>

      {/* Issue Type Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-brand-900">
          {issueLabels[job.issueType] ?? job.issueType}
        </h1>
        {job.description && (
          <p className="mt-1 text-sm text-neutral-500">{job.description}</p>
        )}
      </div>

      {/* Status Progress */}
      {(isActive || isCompleted) && (
        <div className="mb-6 rounded-2xl bg-white p-4 shadow-sm">
          <p className="mb-3 text-xs font-semibold uppercase text-neutral-500">
            Progress
          </p>
          <div className="flex items-center gap-1">
            {statusSteps.map((step, i) => {
              const stepIdx = i;
              const isReached =
                isCompleted || (currentStepIndex >= 0 && stepIdx <= currentStepIndex);
              return (
                <div key={step.key} className="flex flex-1 flex-col items-center">
                  <div
                    className={`h-1.5 w-full rounded-full ${
                      isReached ? "bg-brand-500" : "bg-gray-200"
                    }`}
                  />
                  <span
                    className={`mt-1.5 text-[10px] font-medium ${
                      isReached ? "text-brand-600" : "text-gray-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Driver Info */}
      <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
        <p className="mb-2 text-xs font-semibold uppercase text-neutral-500">
          Driver
        </p>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-600 font-semibold">
            {job.driverName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-brand-900">{job.driverName}</p>
            <p className="text-sm text-neutral-500">{job.driverPhone}</p>
          </div>
          <a
            href={`https://wa.me/${job.driverPhone.replace(/[^0-9]/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl bg-green-500 px-3 py-2 text-xs font-semibold text-white"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            WhatsApp
          </a>
        </div>
      </div>

      {/* Vehicle Info */}
      {job.vehicle && (
        <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
          <p className="mb-2 text-xs font-semibold uppercase text-neutral-500">
            Vehicle
          </p>
          <p className="font-semibold text-brand-900">
            {job.vehicle.make} {job.vehicle.model}
            {job.vehicle.year ? ` (${job.vehicle.year})` : ""}
          </p>
          {job.vehicle.plateNumber && (
            <p className="text-sm text-neutral-500">
              {job.vehicle.plateNumber}
            </p>
          )}
        </div>
      )}

      {/* Location */}
      {job.pickupAddress && (
        <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
          <p className="mb-2 text-xs font-semibold uppercase text-neutral-500">
            Location
          </p>
          <p className="text-sm text-brand-900">{job.pickupAddress}</p>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${job.pickupLat},${job.pickupLng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand-500"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="3 11 22 2 13 21 11 13 3 11" />
            </svg>
            Navigate
          </a>
        </div>
      )}

      {/* Agreed Price */}
      {job.agreedPrice && (
        <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
          <p className="mb-1 text-xs font-semibold uppercase text-neutral-500">
            Agreed Price
          </p>
          <p className="text-2xl font-bold text-brand-900">
            ${job.agreedPrice}
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Price Input Modal */}
      {showPriceInput && (
        <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm border border-brand-200">
          <p className="mb-2 text-sm font-semibold text-brand-900">
            Set agreed price before completing
          </p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-neutral-500">
                $
              </span>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0"
                min="1"
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-7 pr-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
            <button
              onClick={handleSetPrice}
              disabled={isPending}
              className="rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {isPending ? "..." : "Confirm & Complete"}
            </button>
          </div>
        </div>
      )}

      {/* Cancel Input */}
      {showCancelInput && (
        <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm border border-red-200">
          <p className="mb-2 text-sm font-semibold text-brand-900">
            Reason for cancellation
          </p>
          <input
            type="text"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Enter reason..."
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => {
                setShowCancelInput(false);
                setCancelReason("");
              }}
              className="flex-1 rounded-xl border border-gray-200 py-2 text-sm font-medium text-neutral-500"
            >
              Never mind
            </button>
            <button
              onClick={handleCancel}
              disabled={isPending}
              className="flex-1 rounded-xl bg-red-500 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {isPending ? "..." : "Cancel Job"}
            </button>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {isActive && !showPriceInput && (
        <div className="space-y-3">
          {nextStatus && (
            <button
              onClick={handleProgress}
              disabled={isPending}
              className="w-full rounded-2xl bg-brand-500 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-50"
            >
              {isPending ? "Updating..." : getNextButtonLabel()}
            </button>
          )}

          {!showCancelInput && (
            <button
              onClick={handleCancel}
              disabled={isPending}
              className="w-full rounded-2xl border border-red-200 py-3 text-sm font-semibold text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              Cancel Job
            </button>
          )}
        </div>
      )}

      {/* Completed State */}
      {isCompleted && (
        <div className="mt-4 rounded-2xl bg-brand-50 p-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-100">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#1D9E75"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-brand-900">Job Completed</h3>
          <p className="mt-1 text-sm text-neutral-500">
            Waiting for driver rating. Great work!
          </p>
          {job.agreedPrice && (
            <p className="mt-2 text-2xl font-bold text-brand-600">
              ${job.agreedPrice}
            </p>
          )}
          <Link
            href="/"
            className="mt-4 inline-block rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Back to Home
          </Link>
        </div>
      )}

      {/* Cancelled State */}
      {isCancelled && (
        <div className="mt-4 rounded-2xl bg-red-50 p-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ef4444"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-brand-900">Job Cancelled</h3>
          <p className="mt-1 text-sm text-neutral-500">
            This job has been cancelled.
          </p>
          <Link
            href="/jobs"
            className="mt-4 inline-block rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Back to Jobs
          </Link>
        </div>
      )}
    </div>
  );
}
