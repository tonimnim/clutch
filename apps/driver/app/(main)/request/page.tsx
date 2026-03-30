"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createJob } from "./actions";
import { getDriverVehicles } from "./actions";

const ISSUE_TYPES = [
  { value: "tyre", label: "Tyre", icon: "\u26AB" },
  { value: "battery", label: "Battery", icon: "\uD83D\uDD0B" },
  { value: "engine", label: "Engine", icon: "\u2699\uFE0F" },
  { value: "tow", label: "Tow", icon: "\uD83D\uDE9C" },
  { value: "electrical", label: "Electrical", icon: "\u26A1" },
  { value: "bodywork", label: "Bodywork", icon: "\uD83D\uDEE0\uFE0F" },
  { value: "gearbox", label: "Gearbox", icon: "\uD83D\uDD27" },
  { value: "ac", label: "A/C", icon: "\u2744\uFE0F" },
  { value: "diagnostics", label: "Diagnostics", icon: "\uD83D\uDCCA" },
  { value: "brakes", label: "Brakes", icon: "\uD83D\uDED1" },
  { value: "oil_change", label: "Oil Change", icon: "\uD83D\uDEE2\uFE0F" },
  { value: "suspension", label: "Suspension", icon: "\uD83C\uDFCE\uFE0F" },
  { value: "other", label: "Other", icon: "\u2753" },
] as const;

type IssueType = (typeof ISSUE_TYPES)[number]["value"];

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number | null;
  plateNumber: string | null;
  isDefault: boolean;
}

interface LocationData {
  lat: number;
  lng: number;
}

export default function RequestHelpPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [step, setStep] = useState(1);
  const [issueType, setIssueType] = useState<IssueType | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    null
  );
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState<LocationData | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch vehicles on mount
  useEffect(() => {
    getDriverVehicles().then((result) => {
      if (result.vehicles) {
        setVehicles(result.vehicles);
        const defaultVehicle = result.vehicles.find((v) => v.isDefault);
        if (defaultVehicle) {
          setSelectedVehicleId(defaultVehicle.id);
        }
      }
      setLoadingVehicles(false);
    });
  }, []);

  // Fetch location on mount
  useEffect(() => {
    requestLocation();
  }, []);

  function requestLocation() {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }
    setLoadingLocation(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLoadingLocation(false);
      },
      (err) => {
        setLocationError(
          "Unable to get your location. Please enable location services."
        );
        setLoadingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function handleSelectIssue(type: IssueType) {
    setIssueType(type);
    setStep(2);
  }

  function handleSelectVehicle(vehicleId: string | null) {
    setSelectedVehicleId(vehicleId);
    setStep(3);
  }

  function handleConfirmDetails() {
    setStep(4);
  }

  function handleSubmit() {
    if (!issueType || !location) return;

    setError(null);
    startTransition(async () => {
      const result = await createJob({
        issueType,
        description: description.trim() || undefined,
        pickupLat: location.lat,
        pickupLng: location.lng,
        driverVehicleId: selectedVehicleId || undefined,
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      if (result.jobId) {
        router.push(`/request/mechanics?jobId=${result.jobId}`);
      }
    });
  }

  return (
    <div className="px-4 pt-6">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        {step > 1 && (
          <button
            onClick={() => setStep(step - 1)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-gray-200"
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
        )}
        <div>
          <h1 className="text-xl font-bold text-brand-900">Request Help</h1>
          <p className="text-sm text-neutral-500">
            Step {step} of 4
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-6 flex gap-1.5">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`h-1 flex-1 rounded-full transition-colors ${
              s <= step ? "bg-brand-500" : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      {/* Step 1: Select Issue */}
      {step === 1 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-brand-900">
            What do you need help with?
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {ISSUE_TYPES.map((issue) => (
              <button
                key={issue.value}
                onClick={() => handleSelectIssue(issue.value)}
                className={`flex flex-col items-center gap-2 rounded-2xl border p-4 transition-all active:scale-95 ${
                  issueType === issue.value
                    ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                    : "border-gray-200 bg-white"
                }`}
              >
                <span className="text-2xl">{issue.icon}</span>
                <span className="text-xs font-medium text-brand-900">
                  {issue.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Select Vehicle */}
      {step === 2 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-brand-900">
            Which vehicle needs help?
          </h2>

          {loadingVehicles ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
            </div>
          ) : (
            <div className="space-y-3">
              {vehicles.map((vehicle) => (
                <button
                  key={vehicle.id}
                  onClick={() => handleSelectVehicle(vehicle.id)}
                  className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${
                    selectedVehicleId === vehicle.id
                      ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#5E5D59"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 17h14M5 17a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h1l2-3h8l2 3h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2M7 17v2m10-2v2" />
                      <circle cx="7.5" cy="13.5" r="1.5" />
                      <circle cx="16.5" cy="13.5" r="1.5" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-brand-900">
                      {vehicle.make} {vehicle.model}
                    </p>
                    <p className="text-sm text-neutral-500">
                      {vehicle.year && `${vehicle.year} - `}
                      {vehicle.plateNumber || "No plate"}
                      {vehicle.isDefault && " (Default)"}
                    </p>
                  </div>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#5E5D59"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              ))}

              <button
                onClick={() => handleSelectVehicle(null)}
                className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${
                  selectedVehicleId === null && !loadingVehicles
                    ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                    : "border-gray-200 bg-white"
                }`}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100">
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
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="16" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-brand-900">Other Vehicle</p>
                  <p className="text-sm text-neutral-500">
                    Not listed above
                  </p>
                </div>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#5E5D59"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Description & Location */}
      {step === 3 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-brand-900">
            Details & Location
          </h2>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="description"
                className="mb-1.5 block text-sm font-medium text-brand-900"
              >
                Description (optional)
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue in more detail..."
                rows={3}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-brand-900">
                Your Location
              </label>

              {loadingLocation ? (
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
                  <p className="text-sm text-neutral-500">
                    Getting your location...
                  </p>
                </div>
              ) : location ? (
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#1D9E75"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-brand-900">
                        Location detected
                      </p>
                      <p className="text-xs text-neutral-500">
                        {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={requestLocation}
                    className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-brand-500"
                  >
                    Refresh Location
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <p className="mb-2 text-sm text-red-600">
                    {locationError || "Unable to get location"}
                  </p>
                  <button
                    onClick={requestLocation}
                    className="rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-700"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleConfirmDetails}
            disabled={!location}
            className="mt-6 w-full rounded-xl bg-brand-500 px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue
          </button>
        </div>
      )}

      {/* Step 4: Review & Submit */}
      {step === 4 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-brand-900">
            Review & Submit
          </h2>

          <div className="space-y-3">
            {/* Issue type */}
            <div className="rounded-2xl border border-gray-200 bg-white p-4">
              <p className="mb-1 text-xs font-medium uppercase text-neutral-500">
                Issue Type
              </p>
              <p className="font-semibold text-brand-900">
                {ISSUE_TYPES.find((i) => i.value === issueType)?.icon}{" "}
                {ISSUE_TYPES.find((i) => i.value === issueType)?.label}
              </p>
            </div>

            {/* Vehicle */}
            <div className="rounded-2xl border border-gray-200 bg-white p-4">
              <p className="mb-1 text-xs font-medium uppercase text-neutral-500">
                Vehicle
              </p>
              <p className="font-semibold text-brand-900">
                {selectedVehicleId
                  ? (() => {
                      const v = vehicles.find(
                        (v) => v.id === selectedVehicleId
                      );
                      return v
                        ? `${v.make} ${v.model}${v.plateNumber ? ` (${v.plateNumber})` : ""}`
                        : "Selected vehicle";
                    })()
                  : "Other vehicle"}
              </p>
            </div>

            {/* Description */}
            {description.trim() && (
              <div className="rounded-2xl border border-gray-200 bg-white p-4">
                <p className="mb-1 text-xs font-medium uppercase text-neutral-500">
                  Description
                </p>
                <p className="text-sm text-brand-900">{description}</p>
              </div>
            )}

            {/* Location */}
            <div className="rounded-2xl border border-gray-200 bg-white p-4">
              <p className="mb-1 text-xs font-medium uppercase text-neutral-500">
                Pickup Location
              </p>
              <p className="text-sm text-brand-900">
                {location?.lat.toFixed(6)}, {location?.lng.toFixed(6)}
              </p>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={isPending}
            className="mt-6 w-full rounded-xl bg-brand-500 px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Submitting..." : "Find Nearby Mechanics"}
          </button>
        </div>
      )}
    </div>
  );
}
