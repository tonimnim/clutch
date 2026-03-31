"use client";

import { useTransition, useState } from "react";
import { acceptJob, declineJob } from "./actions";
import { useRouter } from "next/navigation";

interface JobRequest {
  id: string;
  issueType: string;
  description: string | null;
  pickupAddress: string | null;
  status: string;
  createdAt: Date;
  driverName: string;
  driverPhone: string;
}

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

export function JobRequestCard({
  job,
  issueLabel,
}: {
  job: JobRequest;
  issueLabel: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [showDeclineReason, setShowDeclineReason] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const router = useRouter();

  function handleAccept() {
    setError(null);
    startTransition(async () => {
      const result = await acceptJob(job.id);
      if (result.error) {
        setError(result.error);
      } else {
        router.push(`/jobs/${job.id}`);
      }
    });
  }

  function handleDecline() {
    if (!showDeclineReason) {
      setShowDeclineReason(true);
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await declineJob(job.id, declineReason);
      if (result.error) {
        setError(result.error);
      } else {
        router.refresh();
      }
    });
  }

  return (
    <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-brand-900">{issueLabel}</span>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
              New
            </span>
          </div>
          <p className="mt-1 text-sm text-neutral-500">{job.driverName}</p>
          {job.pickupAddress && (
            <p className="mt-1 text-xs text-neutral-500 line-clamp-1">
              {job.pickupAddress}
            </p>
          )}
          {job.description && (
            <p className="mt-1 text-xs text-gray-400 line-clamp-2">
              {job.description}
            </p>
          )}
        </div>
        <span className="text-xs text-neutral-500">
          {timeAgo(job.createdAt)}
        </span>
      </div>

      {error && (
        <div className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">
          {error}
        </div>
      )}

      {showDeclineReason && (
        <div className="mt-3">
          <input
            type="text"
            value={declineReason}
            onChange={(e) => setDeclineReason(e.target.value)}
            placeholder="Reason for declining (optional)"
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
      )}

      <div className="mt-4 flex gap-3">
        <button
          onClick={handleDecline}
          disabled={isPending}
          className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-neutral-500 transition-colors hover:bg-gray-50 disabled:opacity-50"
        >
          Decline
        </button>
        <button
          onClick={handleAccept}
          disabled={isPending}
          className="flex-1 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-50"
        >
          {isPending ? "..." : "Accept"}
        </button>
      </div>
    </div>
  );
}
