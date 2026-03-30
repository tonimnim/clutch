"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getProfile, updateProfile, type UpdateProfileState } from "../actions";

const ALL_SPECIALIZATIONS = [
  "Engine",
  "Electrical",
  "Tyres",
  "Bodywork",
  "Gearbox",
  "AC/Cooling",
  "Brakes",
  "Suspension",
  "Diagnostics",
  "General",
];

const ALL_CAR_BRANDS = [
  "Toyota",
  "Honda",
  "Nissan",
  "Mercedes-Benz",
  "BMW",
  "Volkswagen",
  "Hyundai",
  "Kia",
  "Ford",
  "Isuzu",
  "Mitsubishi",
  "Suzuki",
  "Peugeot",
  "Subaru",
  "Mazda",
];

const initialState: UpdateProfileState = {};

export default function EditProfilePage() {
  const [state, formAction, pending] = useActionState(
    updateProfile,
    initialState
  );
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedSpecs, setSelectedSpecs] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [mechanicType, setMechanicType] = useState<string>("individual");
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProfile().then(({ user, profile }) => {
      setName(user.name);
      setPhone(user.phone);
      setSelectedSpecs(
        (profile?.specializations?.filter(Boolean) as string[]) ?? []
      );
      setSelectedBrands(
        (profile?.carBrands?.filter(Boolean) as string[]) ?? []
      );
      setMechanicType(profile?.mechanicType ?? "individual");
      setBusinessName(profile?.businessName ?? "");
      setBusinessAddress(profile?.businessAddress ?? "");
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (state.success) {
      router.push("/profile");
      router.refresh();
    }
  }, [state.success, router]);

  function toggleSpec(spec: string) {
    setSelectedSpecs((prev) => {
      if (prev.includes(spec)) return prev.filter((s) => s !== spec);
      if (prev.length >= 2) return prev;
      return [...prev, spec];
    });
  }

  function toggleBrand(brand: string) {
    setSelectedBrands((prev) => {
      if (prev.includes(brand)) return prev.filter((b) => b !== brand);
      if (prev.length >= 5) return prev;
      return [...prev, brand];
    });
  }

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-gray-50 pb-8">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center gap-3 bg-white px-4 py-4 shadow-sm">
        <Link
          href="/profile"
          className="flex h-10 w-10 items-center justify-center rounded-full transition-colors active:bg-gray-100"
        >
          <svg
            className="h-5 w-5 text-brand-900"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 19.5L8.25 12l7.5-7.5"
            />
          </svg>
        </Link>
        <h1 className="text-lg font-bold text-brand-900">Edit Profile</h1>
      </div>

      <form action={formAction} className="px-4 pt-6">
        {/* Hidden fields for chip selections */}
        {selectedSpecs.map((s) => (
          <input key={s} type="hidden" name="specializations" value={s} />
        ))}
        {selectedBrands.map((b) => (
          <input key={b} type="hidden" name="carBrands" value={b} />
        ))}

        {/* Name */}
        <div className="mb-4">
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
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        {/* Phone */}
        <div className="mb-6">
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
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        {/* Business Fields (garage only) */}
        {mechanicType === "garage" && (
          <>
            <div className="mb-4">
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
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Kamau Auto Repairs"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div className="mb-6">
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
                value={businessAddress}
                onChange={(e) => setBusinessAddress(e.target.value)}
                placeholder="e.g. 123 Moi Avenue, Nairobi"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </>
        )}

        {/* Specializations Picker */}
        <div className="mb-6">
          <label className="mb-1 block text-sm font-medium text-brand-900">
            Specializations{" "}
            <span className="font-normal text-neutral-500">
              (select up to 2)
            </span>
          </label>
          <p className="mb-3 text-xs text-neutral-500">
            {selectedSpecs.length}/2 selected
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_SPECIALIZATIONS.map((spec) => {
              const isSelected = selectedSpecs.includes(spec);
              return (
                <button
                  key={spec}
                  type="button"
                  onClick={() => toggleSpec(spec)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isSelected
                      ? "bg-brand-500 text-white"
                      : "border border-gray-300 bg-white text-brand-900 active:bg-gray-50"
                  }`}
                >
                  {spec}
                </button>
              );
            })}
          </div>
        </div>

        {/* Car Brands Picker */}
        <div className="mb-6">
          <label className="mb-1 block text-sm font-medium text-brand-900">
            Car Brands{" "}
            <span className="font-normal text-neutral-500">
              (select up to 5)
            </span>
          </label>
          <p className="mb-3 text-xs text-neutral-500">
            {selectedBrands.length}/5 selected
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_CAR_BRANDS.map((brand) => {
              const isSelected = selectedBrands.includes(brand);
              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => toggleBrand(brand)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isSelected
                      ? "bg-brand-500 text-white"
                      : "border border-gray-300 bg-white text-brand-900 active:bg-gray-50"
                  }`}
                >
                  {brand}
                </button>
              );
            })}
          </div>
        </div>

        {/* Error / Success */}
        {state.error && (
          <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {state.error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
