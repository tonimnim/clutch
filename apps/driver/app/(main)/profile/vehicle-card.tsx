"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

type Vehicle = {
  id: string;
  driverId: string;
  make: string;
  model: string;
  year: number | null;
  plateNumber: string | null;
  isDefault: boolean;
  createdAt: Date;
};

export function VehicleCard({
  vehicle,
  setDefaultVehicle,
  deleteVehicle,
}: {
  vehicle: Vehicle;
  setDefaultVehicle: (id: string) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
}) {
  const [showActions, setShowActions] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 shadow-sm overflow-hidden">
      <div
        className="flex items-center gap-3 p-4"
        onClick={() => setShowActions(!showActions)}
      >
        {/* Vehicle icon */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50">
          <svg className="h-5 w-5 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0H21M3.375 14.25h3.75L8.25 9.75h7.5l1.125 4.5h3.75" />
          </svg>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-semibold text-brand-900">
              {vehicle.year ? `${vehicle.year} ` : ""}{vehicle.make} {vehicle.model}
            </p>
            {vehicle.isDefault && (
              <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-brand-500 px-2 py-0.5 text-xs font-semibold text-white" title="Default vehicle">
                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                Default
              </span>
            )}
          </div>
          {vehicle.plateNumber && (
            <p className="text-xs text-neutral-500">{vehicle.plateNumber}</p>
          )}
        </div>

        {/* Chevron */}
        <svg
          className={`h-4 w-4 text-gray-400 transition-transform ${showActions ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </div>

      {/* Action buttons */}
      {showActions && (
        <div className="flex border-t border-white/30 divide-x divide-white/30">
          <Link
            href={`/profile/vehicles/${vehicle.id}/edit`}
            className="flex-1 py-2.5 text-center text-xs font-medium text-brand-600 transition-colors hover:bg-brand-50"
          >
            Edit
          </Link>
          {!vehicle.isDefault && (
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                startTransition(() => setDefaultVehicle(vehicle.id));
              }}
              className="flex-1 py-2.5 text-center text-xs font-medium text-amber-600 transition-colors hover:bg-amber-50 disabled:opacity-50"
            >
              Set Default
            </button>
          )}
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              if (confirm("Delete this vehicle?")) {
                startTransition(() => deleteVehicle(vehicle.id));
              }
            }}
            className="flex-1 py-2.5 text-center text-xs font-medium text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
