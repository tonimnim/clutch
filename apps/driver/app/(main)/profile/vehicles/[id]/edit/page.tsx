"use client";

import { useActionState, useEffect, useState, useTransition, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getVehicle,
  updateVehicle,
  deleteVehicle,
  type VehicleActionState,
} from "../../actions";

const initialState: VehicleActionState = {};

export default function EditVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [state, formAction, pending] = useActionState(
    updateVehicle,
    initialState
  );
  const [isDeleting, startDeleteTransition] = useTransition();
  const router = useRouter();

  const [vehicle, setVehicle] = useState<{
    id: string;
    make: string;
    model: string;
    year: number | null;
    plateNumber: string | null;
    isDefault: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getVehicle(id).then((v) => {
      setVehicle(v);
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center bg-gray-50 gap-4">
        <p className="text-sm text-neutral-500">Vehicle not found.</p>
        <Link href="/profile" className="text-sm font-semibold text-brand-500">
          Back to profile
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center gap-3 bg-white px-4 py-3 shadow-sm">
        <Link
          href="/profile"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 transition-colors hover:bg-gray-200"
        >
          <svg className="h-5 w-5 text-brand-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </Link>
        <h1 className="text-lg font-bold text-brand-900">Edit Vehicle</h1>
      </div>

      <div className="p-4">
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="id" value={vehicle.id} />

          <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4 shadow-sm space-y-4">
            <div>
              <label
                htmlFor="make"
                className="mb-1 block text-sm font-medium text-brand-900"
              >
                Make
              </label>
              <input
                id="make"
                name="make"
                type="text"
                required
                defaultValue={vehicle.make}
                placeholder="e.g. Toyota"
                className="w-full rounded-xl border border-white/20 bg-white/60 backdrop-blur-sm px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="model"
                className="mb-1 block text-sm font-medium text-brand-900"
              >
                Model
              </label>
              <input
                id="model"
                name="model"
                type="text"
                required
                defaultValue={vehicle.model}
                placeholder="e.g. Camry"
                className="w-full rounded-xl border border-white/20 bg-white/60 backdrop-blur-sm px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="year"
                className="mb-1 block text-sm font-medium text-brand-900"
              >
                Year
              </label>
              <input
                id="year"
                name="year"
                type="number"
                required
                min={1990}
                max={2026}
                defaultValue={vehicle.year ?? ""}
                placeholder="e.g. 2022"
                className="w-full rounded-xl border border-white/20 bg-white/60 backdrop-blur-sm px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="plateNumber"
                className="mb-1 block text-sm font-medium text-brand-900"
              >
                Plate Number
              </label>
              <input
                id="plateNumber"
                name="plateNumber"
                type="text"
                defaultValue={vehicle.plateNumber ?? ""}
                placeholder="e.g. KAA 123A"
                className="w-full rounded-xl border border-white/20 bg-white/60 backdrop-blur-sm px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <label className="flex items-center gap-3 pt-1">
              <input
                name="isDefault"
                type="checkbox"
                defaultChecked={vehicle.isDefault}
                className="h-5 w-5 rounded-md border-gray-300 text-brand-500 focus:ring-brand-500"
              />
              <span className="text-sm text-brand-900">
                Set as default vehicle
              </span>
            </label>
          </div>

          {state.error && (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {state.error}
            </div>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? "Saving..." : "Save Changes"}
          </button>
        </form>

        {/* Delete button */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => {
              if (confirm("Are you sure you want to delete this vehicle? This cannot be undone.")) {
                startDeleteTransition(() => deleteVehicle(vehicle.id));
              }
            }}
            className="w-full rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-500 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Delete Vehicle"}
          </button>
        </div>
      </div>
    </div>
  );
}
