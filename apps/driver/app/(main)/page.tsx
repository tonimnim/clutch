"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useGeolocation } from "../hooks/use-geolocation";
import {
  getNearbyMechanics,
  getDriverProfile,
  type NearbyMechanicResult,
  type DriverProfile,
} from "./actions";

// ── Constants ────────────────────────────────────────────────────────────────

type IssueFilter = {
  label: string;
  value: string | null;
};

const ISSUE_FILTERS: IssueFilter[] = [
  { label: "All", value: null },
  { label: "Flat Tyre", value: "tyre" },
  { label: "Battery", value: "battery" },
  { label: "Engine", value: "engine" },
  { label: "Electrical", value: "electrical" },
  { label: "Brakes", value: "brakes" },
  { label: "Tow", value: "tow" },
  { label: "Other", value: "other" },
];

const SPECIALIZATION_LABELS: Record<string, string> = {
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

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-white/20 bg-white/70 p-4 shadow-sm backdrop-blur-lg animate-pulse">
      <div className="flex items-start gap-3">
        <div className="h-12 w-12 shrink-0 rounded-full bg-gray-200" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-1/2 rounded-full bg-gray-200" />
          <div className="h-3 w-1/3 rounded-full bg-gray-200" />
          <div className="flex gap-1 pt-1">
            <div className="h-5 w-14 rounded-full bg-gray-200" />
            <div className="h-5 w-16 rounded-full bg-gray-200" />
          </div>
        </div>
        <div className="h-4 w-10 rounded-full bg-gray-200" />
      </div>
    </div>
  );
}

function StarRating({ value }: { value: string | null }) {
  const rating = value ? Number(value) : null;
  if (!rating) {
    return <span className="text-xs text-neutral-500">New</span>;
  }
  return (
    <span className="flex items-center gap-0.5">
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="#F59E0B"
        stroke="#F59E0B"
        strokeWidth="1"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
      <span className="text-xs font-medium text-neutral-600">
        {rating.toFixed(1)}
      </span>
    </span>
  );
}

function MechanicCard({
  mechanic,
  onTap,
}: {
  mechanic: NearbyMechanicResult;
  onTap: () => void;
}) {
  return (
    <button
      onClick={onTap}
      className="w-full rounded-2xl border border-white/20 bg-white/70 p-4 shadow-sm backdrop-blur-lg text-left transition-transform active:scale-[0.98]"
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        {mechanic.avatarUrl ? (
          <img
            src={mechanic.avatarUrl}
            alt={mechanic.name}
            className="h-12 w-12 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
            {getInitials(mechanic.name)}
          </div>
        )}

        <div className="flex-1 min-w-0">
          {/* Name + distance */}
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-semibold text-brand-900">
              {mechanic.name}
            </p>
            <span className="shrink-0 text-sm font-semibold text-brand-500">
              {mechanic.distance < 1
                ? `${Math.round(mechanic.distance * 1000)}m`
                : `${mechanic.distance.toFixed(1)}km`}
            </span>
          </div>

          {/* Rating + jobs + ETA */}
          <div className="mt-1 flex items-center gap-3">
            <StarRating value={mechanic.ratingAvg} />
            <span className="text-xs text-neutral-500">
              {mechanic.totalJobs} job{mechanic.totalJobs !== 1 ? "s" : ""}
            </span>
            <span className="text-xs text-neutral-500">
              ~{mechanic.estimatedArrival}
            </span>
          </div>

          {/* Specializations */}
          {mechanic.specializations && mechanic.specializations.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {mechanic.specializations.slice(0, 3).map((spec) => (
                <span
                  key={spec}
                  className="rounded-full border border-white/30 bg-white/60 px-2 py-0.5 text-xs text-neutral-600 backdrop-blur-sm"
                >
                  {SPECIALIZATION_LABELS[spec] ?? spec}
                </span>
              ))}
              {mechanic.specializations.length > 3 && (
                <span className="rounded-full border border-white/30 bg-white/60 px-2 py-0.5 text-xs text-neutral-500 backdrop-blur-sm">
                  +{mechanic.specializations.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Car brands */}
          {mechanic.carBrands && mechanic.carBrands.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {mechanic.carBrands.slice(0, 3).map((brand) => (
                <span
                  key={brand}
                  className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700"
                >
                  {brand}
                </span>
              ))}
              {mechanic.carBrands.length > 3 && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-500">
                  +{mechanic.carBrands.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const router = useRouter();
  const geo = useGeolocation({ enableHighAccuracy: true, maximumAge: 30_000 });

  const [profile, setProfile] = useState<DriverProfile | null>(null);
  const [mechanics, setMechanics] = useState<NearbyMechanicResult[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);
  const [loadingMechanics, setLoadingMechanics] = useState(false);
  const [mechanicsError, setMechanicsError] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);
  const [, startTransition] = useTransition();

  // Load driver profile once
  useEffect(() => {
    getDriverProfile().then((result) => {
      if (result.profile) setProfile(result.profile);
    });
  }, []);

  // Fetch mechanics when we have a location
  useEffect(() => {
    if (geo.lat === null || geo.lng === null) return;

    setLoadingMechanics(true);
    setMechanicsError(null);

    startTransition(() => {
      getNearbyMechanics({
        lat: geo.lat!,
        lng: geo.lng!,
        issueType: selectedIssue ?? undefined,
      }).then((result) => {
        if (result.error) {
          setMechanicsError(result.error);
        } else {
          setMechanics(result.mechanics ?? []);
        }
        setLoadingMechanics(false);
        setHasFetched(true);
      });
    });
  }, [geo.lat, geo.lng, selectedIssue]);

  function handleIssueSelect(value: string | null) {
    setSelectedIssue(value);
    setHasFetched(false);
  }

  function handleMechanicTap(mechanicId: string) {
    router.push(`/mechanic/${mechanicId}`);
  }

  function handleRetry() {
    if (geo.lat === null || geo.lng === null) return;
    setHasFetched(false);
    setLoadingMechanics(true);
    setMechanicsError(null);

    getNearbyMechanics({
      lat: geo.lat,
      lng: geo.lng,
      issueType: selectedIssue ?? undefined,
    }).then((result) => {
      if (result.error) {
        setMechanicsError(result.error);
      } else {
        setMechanics(result.mechanics ?? []);
      }
      setLoadingMechanics(false);
      setHasFetched(true);
    });
  }

  const firstName = profile?.firstName ?? "there";
  const today = formatDate(new Date());

  // Determine location display string
  let locationLabel = "Getting location...";
  if (geo.error) {
    locationLabel = "Location unavailable";
  } else if (geo.lat !== null && geo.lng !== null) {
    locationLabel = "Near you";
  }

  const isLoading = geo.loading || loadingMechanics;

  return (
    <div className="min-h-full bg-gray-50/80 px-4 pt-6">
      {/* ── Header ── */}
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-brand-900">Hey, {firstName}</h1>
        <div className="mt-1 flex items-center gap-1.5">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#1D9E75"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
          <span className="text-xs text-neutral-500">{locationLabel}</span>
          <span className="mx-1 text-xs text-neutral-300">·</span>
          <span className="text-xs text-neutral-500">{today}</span>
        </div>
      </div>

      {/* ── Location denied prompt ── */}
      {geo.error && !geo.loading && (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#D97706"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-0.5 shrink-0"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <div>
              <p className="text-sm font-semibold text-amber-800">
                Location access needed
              </p>
              <p className="mt-0.5 text-xs text-amber-700">
                Enable location in your browser settings to find mechanics near
                you.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Issue type filter chips ── */}
      <div className="-mx-4 mb-5 overflow-x-auto px-4">
        <div className="flex gap-2 pb-1" style={{ width: "max-content" }}>
          {ISSUE_FILTERS.map((filter) => {
            const active = selectedIssue === filter.value;
            return (
              <button
                key={filter.value ?? "all"}
                onClick={() => handleIssueSelect(filter.value)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand-500 text-white shadow-sm"
                    : "border border-white/30 bg-white/60 text-neutral-600 backdrop-blur-sm"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Section heading ── */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-bold text-brand-900">
          {selectedIssue
            ? `${ISSUE_FILTERS.find((f) => f.value === selectedIssue)?.label ?? "Mechanics"} specialists`
            : "Mechanics near you"}
        </h2>
        {!isLoading && hasFetched && mechanics.length > 0 && (
          <span className="text-xs text-neutral-500">
            {mechanics.length} found
          </span>
        )}
      </div>

      {/* ── Mechanic list ── */}
      {geo.error && !geo.loading ? (
        // Location denied — no search possible
        <div className="rounded-2xl border border-white/20 bg-white/70 p-8 text-center backdrop-blur-lg shadow-sm">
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
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
              <circle cx="12" cy="9" r="2.5" />
            </svg>
          </div>
          <p className="mb-1 font-semibold text-brand-900">
            Location required
          </p>
          <p className="text-sm text-neutral-500">
            Please enable location access to browse mechanics nearby.
          </p>
        </div>
      ) : isLoading ? (
        // Skeleton loading state
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : mechanicsError ? (
        // Error state
        <div className="rounded-2xl border border-white/20 bg-white/70 p-8 text-center backdrop-blur-lg shadow-sm">
          <p className="mb-1 font-semibold text-brand-900">
            Could not load mechanics
          </p>
          <p className="mb-4 text-sm text-neutral-500">{mechanicsError}</p>
          <button
            onClick={handleRetry}
            className="rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Retry
          </button>
        </div>
      ) : hasFetched && mechanics.length === 0 ? (
        // Empty state
        <div className="rounded-2xl border border-white/20 bg-white/70 p-8 text-center backdrop-blur-lg shadow-sm">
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
          <p className="mb-4 text-sm text-neutral-500">
            No online mechanics found in your area right now.
          </p>
          <button
            onClick={handleRetry}
            className="rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Retry
          </button>
        </div>
      ) : (
        // Mechanic cards
        <div className="space-y-3 pb-6">
          {mechanics.map((mechanic) => (
            <MechanicCard
              key={mechanic.id}
              mechanic={mechanic}
              onTap={() => handleMechanicTap(mechanic.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
