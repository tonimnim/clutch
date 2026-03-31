"use client";

import { useState, useEffect, useTransition } from "react";
import { useParams, useRouter } from "next/navigation";
import { getJob, cancelJob, rateJob } from "./actions";

interface JobData {
  id: string;
  issueType: string;
  description: string | null;
  status: string;
  pickupAddress: string | null;
  pickupLat: string;
  pickupLng: string;
  createdAt: string;
  mechanic: {
    id: string;
    name: string;
    phone: string;
    avatarUrl: string | null;
    ratingAvg: string | null;
    totalJobs: number;
  } | null;
}

const STATUSES = [
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "en_route", label: "En Route" },
  { key: "arrived", label: "Arrived" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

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

export default function JobTrackingPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [job, setJob] = useState<JobData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cancel state
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  // Rating state
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [ratingComment, setRatingComment] = useState("");
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  useEffect(() => {
    if (!params.id) return;

    getJob(params.id).then((result) => {
      if (result.error) {
        setError(result.error);
      } else if (result.job) {
        setJob(result.job);
        // Show rating prompt if completed and not yet rated
        if (result.job.status === "completed" && !result.hasRated) {
          setShowRating(true);
        }
      }
      setLoading(false);
    });
  }, [params.id]);

  function handleCancel() {
    if (!params.id) return;
    setError(null);
    startTransition(async () => {
      const result = await cancelJob(params.id, cancelReason || undefined);
      if (result.error) {
        setError(result.error);
        return;
      }
      setJob((prev) => (prev ? { ...prev, status: "cancelled" } : prev));
      setShowCancel(false);
    });
  }

  function handleRate() {
    if (!params.id || rating === 0) return;
    setError(null);
    startTransition(async () => {
      const result = await rateJob(
        params.id,
        rating,
        ratingComment.trim() || undefined
      );
      if (result.error) {
        setError(result.error);
        return;
      }
      setRatingSubmitted(true);
      setShowRating(false);
    });
  }

  function getInitials(name: string) {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }

  function getStatusIndex(status: string) {
    return STATUSES.findIndex((s) => s.key === status);
  }

  function formatWhatsAppLink(phone: string) {
    // Remove all non-digit characters except leading +
    const cleaned = phone.replace(/[^\d+]/g, "").replace(/^\+/, "");
    return `https://wa.me/${cleaned}`;
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-3 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="px-4 pt-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <p className="mb-2 font-semibold text-brand-900">Job not found</p>
          <p className="text-sm text-neutral-500">
            {error || "This job does not exist or you don't have access to it."}
          </p>
          <button
            onClick={() => router.push("/")}
            className="mt-4 rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const currentStatusIdx = getStatusIndex(job.status);
  const isCancelled = job.status === "cancelled";
  const isDisputed = job.status === "disputed";
  const isCompleted = job.status === "completed";
  const canCancel = !isCompleted && !isCancelled && !isDisputed;

  return (
    <div className="relative min-h-screen pb-8">
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-br from-brand-50 via-white to-emerald-50" />
      <div className="relative px-4 pt-6 pb-8">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => router.push("/")}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/70 backdrop-blur-lg shadow-sm"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0D2B1F"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <div>
          <h1 className="text-xl font-bold text-brand-900">
            {ISSUE_LABELS[job.issueType] || job.issueType}
          </h1>
          <p className="text-sm text-neutral-500">Job #{job.id.slice(0, 8)}</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Status Progress */}
      {!isCancelled && !isDisputed && (
        <div className="mb-6 rounded-2xl border border-white/20 bg-white/70 p-4 shadow-sm backdrop-blur-lg">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Status
          </p>
          <div className="space-y-0">
            {STATUSES.map((status, idx) => {
              const isActive = idx === currentStatusIdx;
              const isDone = idx < currentStatusIdx;
              const isFuture = idx > currentStatusIdx;

              return (
                <div key={status.key} className="flex items-start gap-3">
                  {/* Dot and line */}
                  <div className="flex flex-col items-center">
                    <div
                      className={`h-4 w-4 rounded-full border-2 ${
                        isDone
                          ? "border-brand-500 bg-brand-500"
                          : isActive
                            ? "border-brand-500 bg-white"
                            : "border-gray-300 bg-white"
                      }`}
                    >
                      {isDone && (
                        <svg
                          className="h-full w-full text-white"
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M4 8l3 3 5-5" />
                        </svg>
                      )}
                    </div>
                    {idx < STATUSES.length - 1 && (
                      <div
                        className={`h-6 w-0.5 ${
                          isDone ? "bg-brand-500" : "bg-gray-200"
                        }`}
                      />
                    )}
                  </div>
                  <p
                    className={`-mt-0.5 text-sm ${
                      isDone
                        ? "font-medium text-brand-600"
                        : isActive
                          ? "font-semibold text-brand-900"
                          : "text-gray-400"
                    }`}
                  >
                    {status.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cancelled / Disputed banner */}
      {isCancelled && (
        <div className="mb-6 rounded-2xl bg-gray-100 p-4 text-center">
          <p className="font-semibold text-gray-600">Job Cancelled</p>
        </div>
      )}
      {isDisputed && (
        <div className="mb-6 rounded-2xl bg-red-50 p-4 text-center">
          <p className="font-semibold text-red-600">Job Disputed</p>
        </div>
      )}

      {/* Mechanic Info */}
      {job.mechanic && (
        <div className="mb-6 rounded-2xl border border-white/20 bg-white/70 p-4 shadow-sm backdrop-blur-lg">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Your Mechanic
          </p>
          <div className="flex items-center gap-3">
            {job.mechanic.avatarUrl ? (
              <img
                src={job.mechanic.avatarUrl}
                alt={job.mechanic.name}
                className="h-14 w-14 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
                {getInitials(job.mechanic.name)}
              </div>
            )}
            <div className="flex-1">
              <p className="font-semibold text-brand-900">
                {job.mechanic.name}
              </p>
              <div className="mt-0.5 flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="#F59E0B"
                    stroke="#F59E0B"
                    strokeWidth="1"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  <span className="text-xs text-neutral-500">
                    {job.mechanic.ratingAvg
                      ? Number(job.mechanic.ratingAvg).toFixed(1)
                      : "New"}
                  </span>
                </div>
                <span className="text-xs text-neutral-500">
                  {job.mechanic.totalJobs} jobs
                </span>
              </div>
            </div>
          </div>

          {/* Phone number — shown after mechanic accepts */}
          {(job.status === "accepted" ||
            job.status === "en_route" ||
            job.status === "arrived" ||
            job.status === "in_progress" ||
            job.status === "completed") && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#5E5D59"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
              </svg>
              <span className="text-sm text-neutral-600">
                {job.mechanic.phone}
              </span>
            </div>
          )}

          {/* WhatsApp button */}
          <a
            href={formatWhatsAppLink(job.mechanic.phone)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#20BD5A]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Contact on WhatsApp
          </a>
        </div>
      )}

      {/* Job Details */}
      <div className="mb-6 rounded-2xl border border-white/20 bg-white/70 p-4 shadow-sm backdrop-blur-lg">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Job Details
        </p>
        {job.description && (
          <div className="mb-3">
            <p className="text-xs text-neutral-500">Description</p>
            <p className="text-sm text-brand-900">{job.description}</p>
          </div>
        )}
        <div>
          <p className="text-xs text-neutral-500">Location</p>
          <p className="text-sm text-brand-900">
            {job.pickupAddress ||
              (job.pickupLat !== "0" || job.pickupLng !== "0"
                ? `${job.pickupLat}, ${job.pickupLng}`
                : "Location not set")}
          </p>
        </div>
      </div>

      {/* Rating prompt for completed jobs */}
      {showRating && !ratingSubmitted && (
        <div className="mb-6 rounded-2xl border border-white/20 bg-white/70 p-4 shadow-sm backdrop-blur-lg">
          <p className="mb-3 text-sm font-semibold text-brand-900">
            How was your experience?
          </p>

          {/* Star rating */}
          <div className="mb-3 flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                className="transition-transform active:scale-90"
              >
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill={star <= rating ? "#F59E0B" : "none"}
                  stroke={star <= rating ? "#F59E0B" : "#D1D5DB"}
                  strokeWidth="1.5"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </button>
            ))}
          </div>

          <textarea
            value={ratingComment}
            onChange={(e) => setRatingComment(e.target.value)}
            placeholder="Leave a comment (optional)"
            rows={2}
            className="mb-3 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />

          <button
            onClick={handleRate}
            disabled={rating === 0 || isPending}
            className="w-full rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Submitting..." : "Submit Rating"}
          </button>
        </div>
      )}

      {ratingSubmitted && (
        <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-center">
          <p className="text-sm font-semibold text-green-700">
            Thank you for your rating!
          </p>
        </div>
      )}

      {/* Cancel button */}
      {canCancel && !showCancel && (
        <button
          onClick={() => setShowCancel(true)}
          className="w-full rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
        >
          Cancel Job
        </button>
      )}

      {/* Cancel confirmation */}
      {showCancel && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <p className="mb-3 text-sm font-semibold text-red-700">
            Are you sure you want to cancel?
          </p>
          <textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Reason for cancellation (optional)"
            rows={2}
            className="mb-3 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
          />
          <div className="flex gap-3">
            <button
              onClick={() => setShowCancel(false)}
              className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-900"
            >
              Keep Job
            </button>
            <button
              onClick={handleCancel}
              disabled={isPending}
              className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {isPending ? "Cancelling..." : "Confirm Cancel"}
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
