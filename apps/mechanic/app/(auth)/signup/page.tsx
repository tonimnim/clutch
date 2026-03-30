"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  mechanicSignUpAction,
  type MechanicSignUpState,
} from "./actions";

const initialState: MechanicSignUpState = {};

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(
    mechanicSignUpAction,
    initialState
  );
  const router = useRouter();
  const [mechanicType, setMechanicType] = useState<
    "individual" | "garage" | null
  >(null);

  useEffect(() => {
    if (state.success) {
      router.push("/login");
    }
  }, [state.success, router]);

  return (
    <div>
      <h1 className="mb-2 text-center text-2xl font-bold text-brand-900">
        Join Clutch as a Mechanic
      </h1>
      <p className="mb-6 text-center text-sm text-neutral-500">
        Sign up to start servicing vehicles with Clutch
      </p>

      <form action={formAction} className="space-y-4">
        {/* Mechanic Type Selector */}
        <div>
          <label className="mb-2 block text-sm font-medium text-brand-900">
            I am a...
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMechanicType("individual")}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                mechanicType === "individual"
                  ? "border-brand-500 bg-brand-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <svg
                className={`h-8 w-8 ${mechanicType === "individual" ? "text-brand-500" : "text-gray-400"}`}
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                />
              </svg>
              <span
                className={`text-sm font-semibold ${mechanicType === "individual" ? "text-brand-900" : "text-gray-600"}`}
              >
                Individual
              </span>
              <span className="text-xs text-neutral-500">Freelance mechanic</span>
            </button>

            <button
              type="button"
              onClick={() => setMechanicType("garage")}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                mechanicType === "garage"
                  ? "border-brand-500 bg-brand-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <svg
                className={`h-8 w-8 ${mechanicType === "garage" ? "text-brand-500" : "text-gray-400"}`}
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72M6.75 18h3.75a.75.75 0 0 0 .75-.75V13.5a.75.75 0 0 0-.75-.75H6.75a.75.75 0 0 0-.75.75v3.75c0 .414.336.75.75.75Z"
                />
              </svg>
              <span
                className={`text-sm font-semibold ${mechanicType === "garage" ? "text-brand-900" : "text-gray-600"}`}
              >
                Garage
              </span>
              <span className="text-xs text-neutral-500">Workshop / shop</span>
            </button>
          </div>
          <input
            type="hidden"
            name="mechanicType"
            value={mechanicType ?? ""}
          />
        </div>

        {/* Business Name (garage only) */}
        {mechanicType === "garage" && (
          <>
            <div>
              <label
                htmlFor="businessName"
                className="mb-1 block text-sm font-medium text-brand-900"
              >
                Business Name
              </label>
              <input
                id="businessName"
                name="businessName"
                type="text"
                required
                placeholder="e.g. Kamau Auto Repairs"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="businessAddress"
                className="mb-1 block text-sm font-medium text-brand-900"
              >
                Workshop Address
              </label>
              <input
                id="businessAddress"
                name="businessAddress"
                type="text"
                placeholder="e.g. 123 Moi Avenue, Nairobi"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
              <p className="mt-1 text-xs text-neutral-500">
                Your workshop location where drivers can find you.
              </p>
            </div>
          </>
        )}

        <div>
          <label
            htmlFor="name"
            className="mb-1 block text-sm font-medium text-brand-900"
          >
            {mechanicType === "garage" ? "Owner / Contact Name" : "Full Name"}
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="John Doe"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-sm font-medium text-brand-900"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="mb-1 block text-sm font-medium text-brand-900"
          >
            Phone Number
          </label>
          <div className="relative">
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="+254 712 345 678"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Used for WhatsApp notifications. Include country code (+254, +234,
            +27).
          </p>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-sm font-medium text-brand-900"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="At least 8 characters"
            minLength={8}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        {state.error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {state.error}
          </div>
        )}

        <button
          type="submit"
          disabled={pending || !mechanicType}
          className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-brand-500 hover:text-brand-600"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
