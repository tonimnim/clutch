"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { requestMechanic } from "./actions";

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number | null;
  plateNumber: string | null;
  isDefault: boolean;
}

interface Mechanic {
  userId: string;
  name: string;
  phone: string;
  avatarUrl: string | null;
  mechanicType: string;
  businessName: string | null;
  businessAddress: string | null;
  specializations: string[];
  carBrands: string[];
  ratingAvg: string | null;
  totalJobs: number;
  verificationStatus: string;
  isOnline: boolean;
}

const ISSUE_OPTIONS = [
  { value: "tyre", label: "Tyre" },
  { value: "battery", label: "Battery" },
  { value: "engine", label: "Engine" },
  { value: "tow", label: "Tow" },
  { value: "electrical", label: "Electrical" },
  { value: "bodywork", label: "Bodywork" },
  { value: "gearbox", label: "Gearbox" },
  { value: "ac", label: "A/C" },
  { value: "diagnostics", label: "Diagnostics" },
  { value: "brakes", label: "Brakes" },
  { value: "oil_change", label: "Oil Change" },
  { value: "suspension", label: "Suspension" },
  { value: "other", label: "Other" },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function StarRating({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill={star <= Math.round(value) ? "#F59E0B" : "none"}
          stroke={star <= Math.round(value) ? "#F59E0B" : "#D1D5DB"}
          strokeWidth="1.5"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

export default function MechanicDetailClient({
  mechanic,
  vehicles,
}: {
  mechanic: Mechanic;
  vehicles: Vehicle[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [showForm, setShowForm] = useState(false);
  const [issueType, setIssueType] = useState("tyre");
  const [vehicleId, setVehicleId] = useState(
    vehicles.find((v) => v.isDefault)?.id ?? vehicles[0]?.id ?? ""
  );
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const ratingValue = mechanic.ratingAvg ? Number(mechanic.ratingAvg) : null;
  const firstName = mechanic.name.split(" ")[0];

  function handleSendRequest() {
    if (!issueType) return;
    setFormError(null);

    startTransition(async () => {
      const result = await requestMechanic(
        mechanic.userId,
        issueType,
        vehicleId || undefined,
        description.trim() || undefined
      );

      if (result.error) {
        setFormError(result.error);
        return;
      }

      router.push(`/jobs/${result.jobId}`);
    });
  }

  return (
    <div className="relative min-h-screen pb-28">
      {/* Gradient background */}
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-br from-brand-50 via-white to-emerald-50" />

      <div className="relative px-4 pt-6">
        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/70 backdrop-blur-lg shadow-sm"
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

        {/* Profile hero card */}
        <div className="mb-5 rounded-2xl border border-white/20 bg-white/70 p-6 shadow-sm backdrop-blur-lg">
          <div className="flex flex-col items-center text-center">
            {/* Avatar */}
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-brand-100 text-2xl font-bold text-brand-700 shadow-lg">
              {mechanic.avatarUrl ? (
                <img
                  src={mechanic.avatarUrl}
                  alt={mechanic.name}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                getInitials(mechanic.name)
              )}
            </div>

            {/* Name + badge */}
            <div className="mb-1 flex items-center gap-2">
              <h1 className="text-xl font-bold text-brand-900">
                {mechanic.name}
              </h1>
              {mechanic.verificationStatus === "verified" && (
                <span title="Verified">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="#22C55E"
                    stroke="none"
                  >
                    <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </span>
              )}
            </div>

            {/* Type badge */}
            <span className="mb-3 rounded-full bg-brand-100 px-3 py-0.5 text-xs font-medium text-brand-700 capitalize">
              {mechanic.mechanicType === "garage" ? "Garage" : "Individual Mechanic"}
            </span>

            {/* Online indicator */}
            <div className="mb-4 flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${mechanic.isOnline ? "bg-green-500" : "bg-gray-300"}`}
              />
              <span className="text-xs text-neutral-500">
                {mechanic.isOnline ? "Online now" : "Offline"}
              </span>
            </div>

            {/* Rating */}
            {ratingValue !== null && ratingValue > 0 ? (
              <div className="flex flex-col items-center gap-1">
                <StarRating value={ratingValue} />
                <p className="text-sm text-neutral-500">
                  <span className="font-semibold text-brand-900">
                    {ratingValue.toFixed(1)}
                  </span>{" "}
                  &middot; {mechanic.totalJobs} job
                  {mechanic.totalJobs !== 1 ? "s" : ""} completed
                </p>
              </div>
            ) : (
              <p className="text-sm text-neutral-500">
                New mechanic &middot; {mechanic.totalJobs} job
                {mechanic.totalJobs !== 1 ? "s" : ""} completed
              </p>
            )}
          </div>
        </div>

        {/* Business info (garage only) */}
        {mechanic.mechanicType === "garage" &&
          (mechanic.businessName || mechanic.businessAddress) && (
            <div className="mb-4 rounded-2xl border border-white/20 bg-white/70 p-4 shadow-sm backdrop-blur-lg">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Business Info
              </p>
              {mechanic.businessName && (
                <p className="font-semibold text-brand-900">
                  {mechanic.businessName}
                </p>
              )}
              {mechanic.businessAddress && (
                <div className="mt-1 flex items-start gap-2">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#5E5D59"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 shrink-0"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <p className="text-sm text-neutral-600">
                    {mechanic.businessAddress}
                  </p>
                </div>
              )}
            </div>
          )}

        {/* Specializations */}
        {mechanic.specializations.length > 0 && (
          <div className="mb-4 rounded-2xl border border-white/20 bg-white/70 p-4 shadow-sm backdrop-blur-lg">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Specializations
            </p>
            <div className="flex flex-wrap gap-2">
              {mechanic.specializations.map((spec) => (
                <span
                  key={spec}
                  className="rounded-full border border-white/20 bg-white/60 px-3 py-1 text-sm font-medium text-brand-800 backdrop-blur-sm"
                >
                  {spec}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Car brands */}
        {mechanic.carBrands.length > 0 && (
          <div className="mb-4 rounded-2xl border border-white/20 bg-white/70 p-4 shadow-sm backdrop-blur-lg">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Car Brands
            </p>
            <div className="flex flex-wrap gap-2">
              {mechanic.carBrands.map((brand) => (
                <span
                  key={brand}
                  className="rounded-full border border-white/20 bg-white/60 px-3 py-1 text-sm font-medium text-brand-800 backdrop-blur-sm"
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky bottom action */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/20 bg-white/80 px-4 pb-6 pt-4 backdrop-blur-xl">
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="w-full rounded-2xl bg-brand-500 py-4 text-base font-bold text-white shadow-lg shadow-brand-500/25 transition-transform active:scale-[0.98]"
          >
            Request Help from {firstName}
          </button>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-brand-900">
                Request Help from {firstName}
              </p>
              <button
                onClick={() => {
                  setShowForm(false);
                  setFormError(null);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {formError && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {formError}
              </div>
            )}

            {/* Issue type */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-500">
                What&apos;s the issue?
              </label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              >
                {ISSUE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Vehicle selector */}
            {vehicles.length > 0 && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-500">
                  Vehicle
                </label>
                <select
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                >
                  <option value="">No vehicle selected</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.year ? `${v.year} ` : ""}
                      {v.make} {v.model}
                      {v.plateNumber ? ` (${v.plateNumber})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Description */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-500">
                Description (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue or any details that may help..."
                rows={2}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <button
              onClick={handleSendRequest}
              disabled={isPending}
              className="w-full rounded-2xl bg-brand-500 py-3.5 text-base font-bold text-white shadow-lg shadow-brand-500/25 transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Sending Request..." : "Send Request"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
