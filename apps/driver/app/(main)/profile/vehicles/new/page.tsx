"use client";

import { useActionState } from "react";
import Link from "next/link";
import { addVehicle, type VehicleActionState } from "../actions";

const initialState: VehicleActionState = {};

export default function AddVehiclePage() {
  const [state, formAction, pending] = useActionState(
    addVehicle,
    initialState
  );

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
        <h1 className="text-lg font-bold text-brand-900">Add Vehicle</h1>
      </div>

      <div className="p-4">
        <form action={formAction} className="space-y-4">
          <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4 shadow-sm space-y-4">
            <p className="text-xs text-neutral-500 pb-1">
              Adding your vehicle helps us find mechanics who specialize in your car.
            </p>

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
                placeholder="e.g. KAA 123A"
                className="w-full rounded-xl border border-white/20 bg-white/60 backdrop-blur-sm px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <label className="flex items-center gap-3 pt-1">
              <input
                name="isDefault"
                type="checkbox"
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
            {pending ? "Adding..." : "Add Vehicle"}
          </button>
        </form>
      </div>
    </div>
  );
}
