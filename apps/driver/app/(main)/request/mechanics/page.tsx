"use client";

import { useState, useEffect, useTransition, use } from "react";
import { useRouter } from "next/navigation";
import { getNearbyMechanics, selectMechanic } from "./actions";

interface Mechanic {
  id: string;
  userId: string;
  name: string;
  avatarUrl: string | null;
  ratingAvg: string | null;
  totalJobs: number;
  specializations: string[] | null;
  distance: number;
  estimatedArrival: string;
}

export default function NearbyMechanicsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { jobId } = use(searchParams) as { jobId?: string };
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectingId, setSelectingId] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId) {
      setError("No job specified.");
      setLoading(false);
      return;
    }

    getNearbyMechanics(jobId).then((result) => {
      if (result.error) {
        setError(result.error);
      } else if (result.mechanics) {
        setMechanics(result.mechanics);
      }
      setLoading(false);
    });
  }, [jobId]);

  function handleSelect(mechanicId: string) {
    if (!jobId) return;
    setSelectingId(mechanicId);
    setError(null);

    startTransition(async () => {
      const result = await selectMechanic(jobId, mechanicId);
      if (result.error) {
        setError(result.error);
        setSelectingId(null);
        return;
      }
      router.push(`/jobs/${jobId}`);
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

  return (
    <div className="px-4 pt-6">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white"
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
            Nearby Mechanics
          </h1>
          <p className="text-sm text-neutral-500">
            {mechanics.length > 0
              ? `${mechanics.length} mechanic${mechanics.length !== 1 ? "s" : ""} found`
              : "Searching..."}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="mb-4 h-10 w-10 animate-spin rounded-full border-3 border-brand-500 border-t-transparent" />
          <p className="text-sm text-neutral-500">
            Finding nearby mechanics...
          </p>
        </div>
      ) : mechanics.length === 0 && !error ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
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
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </div>
          <p className="mb-1 font-semibold text-brand-900">
            No mechanics nearby
          </p>
          <p className="text-sm text-neutral-500">
            No online mechanics found in your area. Please try again later.
          </p>
          <button
            onClick={() => {
              setLoading(true);
              if (jobId) {
                getNearbyMechanics(jobId).then((result) => {
                  if (result.mechanics) setMechanics(result.mechanics);
                  setLoading(false);
                });
              }
            }}
            className="mt-4 rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {mechanics.map((mechanic) => (
            <div
              key={mechanic.id}
              className="rounded-2xl border border-gray-200 bg-white p-4"
            >
              <div className="flex items-start gap-3">
                {/* Avatar */}
                {mechanic.avatarUrl ? (
                  <img
                    src={mechanic.avatarUrl}
                    alt={mechanic.name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                    {getInitials(mechanic.name)}
                  </div>
                )}

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-brand-900">
                      {mechanic.name}
                    </p>
                    <span className="text-sm font-medium text-brand-500">
                      {mechanic.distance < 1
                        ? `${Math.round(mechanic.distance * 1000)}m`
                        : `${mechanic.distance.toFixed(1)}km`}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-3">
                    {/* Rating */}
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
                        {mechanic.ratingAvg
                          ? Number(mechanic.ratingAvg).toFixed(1)
                          : "New"}
                      </span>
                    </div>

                    {/* Total jobs */}
                    <span className="text-xs text-neutral-500">
                      {mechanic.totalJobs} job
                      {mechanic.totalJobs !== 1 ? "s" : ""}
                    </span>

                    {/* ETA */}
                    <span className="text-xs text-neutral-500">
                      ~{mechanic.estimatedArrival}
                    </span>
                  </div>

                  {/* Specializations */}
                  {mechanic.specializations &&
                    mechanic.specializations.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {mechanic.specializations.slice(0, 3).map((spec) => (
                          <span
                            key={spec}
                            className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-neutral-500"
                          >
                            {spec}
                          </span>
                        ))}
                        {mechanic.specializations.length > 3 && (
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-neutral-500">
                            +{mechanic.specializations.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                </div>
              </div>

              <button
                onClick={() => handleSelect(mechanic.userId)}
                disabled={isPending}
                className={`mt-3 w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  selectingId === mechanic.userId
                    ? "bg-brand-600 text-white"
                    : "bg-brand-500 text-white hover:bg-brand-600"
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                {selectingId === mechanic.userId
                  ? "Selecting..."
                  : "Select Mechanic"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
