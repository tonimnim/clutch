"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  updateProfile,
  getDriverProfile,
  type ProfileActionState,
} from "../actions";

const initialState: ProfileActionState = {};

export default function EditProfilePage() {
  const [state, formAction, pending] = useActionState(
    updateProfile,
    initialState
  );
  const router = useRouter();

  const [profile, setProfile] = useState<{
    name: string;
    phone: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDriverProfile().then((data) => {
      setProfile({ name: data.profile.name, phone: data.profile.phone });
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (state.success) {
      router.push("/profile");
      router.refresh();
    }
  }, [state.success, router]);

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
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
        <h1 className="text-lg font-bold text-brand-900">Edit Profile</h1>
      </div>

      <div className="p-4">
        <form action={formAction} className="space-y-4">
          <div className="rounded-2xl bg-white/70 backdrop-blur-lg border border-white/20 p-4 shadow-sm space-y-4">
            <div>
              <label
                htmlFor="name"
                className="mb-1 block text-sm font-medium text-brand-900"
              >
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                autoComplete="name"
                defaultValue={profile?.name ?? ""}
                placeholder="Your full name"
                className="w-full rounded-xl border border-white/20 bg-white/60 backdrop-blur-sm px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1 block text-sm font-medium text-brand-900"
              >
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                defaultValue={profile?.phone ?? ""}
                placeholder="+254 712 345 678"
                className="w-full rounded-xl border border-white/20 bg-white/60 backdrop-blur-sm px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
              <p className="mt-1 text-xs text-neutral-500">
                Include country code (+254, +234, +27).
              </p>
            </div>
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
      </div>
    </div>
  );
}
