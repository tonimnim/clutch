"use client";

import { useActionState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  mechanicSignUpAction,
  type MechanicSignUpState,
} from "./actions";

const AFRICAN_COUNTRIES = [
  { code: "DZ", dial: "+213", flag: "\u{1F1E9}\u{1F1FF}", name: "Algeria" },
  { code: "AO", dial: "+244", flag: "\u{1F1E6}\u{1F1F4}", name: "Angola" },
  { code: "BJ", dial: "+229", flag: "\u{1F1E7}\u{1F1EF}", name: "Benin" },
  { code: "BW", dial: "+267", flag: "\u{1F1E7}\u{1F1FC}", name: "Botswana" },
  { code: "BF", dial: "+226", flag: "\u{1F1E7}\u{1F1EB}", name: "Burkina Faso" },
  { code: "BI", dial: "+257", flag: "\u{1F1E7}\u{1F1EE}", name: "Burundi" },
  { code: "CM", dial: "+237", flag: "\u{1F1E8}\u{1F1F2}", name: "Cameroon" },
  { code: "CV", dial: "+238", flag: "\u{1F1E8}\u{1F1FB}", name: "Cape Verde" },
  { code: "CF", dial: "+236", flag: "\u{1F1E8}\u{1F1EB}", name: "Central African Republic" },
  { code: "TD", dial: "+235", flag: "\u{1F1F9}\u{1F1E9}", name: "Chad" },
  { code: "KM", dial: "+269", flag: "\u{1F1F0}\u{1F1F2}", name: "Comoros" },
  { code: "CD", dial: "+243", flag: "\u{1F1E8}\u{1F1E9}", name: "DR Congo" },
  { code: "CG", dial: "+242", flag: "\u{1F1E8}\u{1F1EC}", name: "Congo" },
  { code: "DJ", dial: "+253", flag: "\u{1F1E9}\u{1F1EF}", name: "Djibouti" },
  { code: "EG", dial: "+20", flag: "\u{1F1EA}\u{1F1EC}", name: "Egypt" },
  { code: "GQ", dial: "+240", flag: "\u{1F1EC}\u{1F1F6}", name: "Equatorial Guinea" },
  { code: "ER", dial: "+291", flag: "\u{1F1EA}\u{1F1F7}", name: "Eritrea" },
  { code: "SZ", dial: "+268", flag: "\u{1F1F8}\u{1F1FF}", name: "Eswatini" },
  { code: "ET", dial: "+251", flag: "\u{1F1EA}\u{1F1F9}", name: "Ethiopia" },
  { code: "GA", dial: "+241", flag: "\u{1F1EC}\u{1F1E6}", name: "Gabon" },
  { code: "GM", dial: "+220", flag: "\u{1F1EC}\u{1F1F2}", name: "Gambia" },
  { code: "GH", dial: "+233", flag: "\u{1F1EC}\u{1F1ED}", name: "Ghana" },
  { code: "GN", dial: "+224", flag: "\u{1F1EC}\u{1F1F3}", name: "Guinea" },
  { code: "GW", dial: "+245", flag: "\u{1F1EC}\u{1F1FC}", name: "Guinea-Bissau" },
  { code: "CI", dial: "+225", flag: "\u{1F1E8}\u{1F1EE}", name: "Ivory Coast" },
  { code: "KE", dial: "+254", flag: "\u{1F1F0}\u{1F1EA}", name: "Kenya" },
  { code: "LS", dial: "+266", flag: "\u{1F1F1}\u{1F1F8}", name: "Lesotho" },
  { code: "LR", dial: "+231", flag: "\u{1F1F1}\u{1F1F7}", name: "Liberia" },
  { code: "LY", dial: "+218", flag: "\u{1F1F1}\u{1F1FE}", name: "Libya" },
  { code: "MG", dial: "+261", flag: "\u{1F1F2}\u{1F1EC}", name: "Madagascar" },
  { code: "MW", dial: "+265", flag: "\u{1F1F2}\u{1F1FC}", name: "Malawi" },
  { code: "ML", dial: "+223", flag: "\u{1F1F2}\u{1F1F1}", name: "Mali" },
  { code: "MR", dial: "+222", flag: "\u{1F1F2}\u{1F1F7}", name: "Mauritania" },
  { code: "MU", dial: "+230", flag: "\u{1F1F2}\u{1F1FA}", name: "Mauritius" },
  { code: "MA", dial: "+212", flag: "\u{1F1F2}\u{1F1E6}", name: "Morocco" },
  { code: "MZ", dial: "+258", flag: "\u{1F1F2}\u{1F1FF}", name: "Mozambique" },
  { code: "NA", dial: "+264", flag: "\u{1F1F3}\u{1F1E6}", name: "Namibia" },
  { code: "NE", dial: "+227", flag: "\u{1F1F3}\u{1F1EA}", name: "Niger" },
  { code: "NG", dial: "+234", flag: "\u{1F1F3}\u{1F1EC}", name: "Nigeria" },
  { code: "RW", dial: "+250", flag: "\u{1F1F7}\u{1F1FC}", name: "Rwanda" },
  { code: "SN", dial: "+221", flag: "\u{1F1F8}\u{1F1F3}", name: "Senegal" },
  { code: "SC", dial: "+248", flag: "\u{1F1F8}\u{1F1E8}", name: "Seychelles" },
  { code: "SL", dial: "+232", flag: "\u{1F1F8}\u{1F1F1}", name: "Sierra Leone" },
  { code: "SO", dial: "+252", flag: "\u{1F1F8}\u{1F1F4}", name: "Somalia" },
  { code: "ZA", dial: "+27", flag: "\u{1F1FF}\u{1F1E6}", name: "South Africa" },
  { code: "SS", dial: "+211", flag: "\u{1F1F8}\u{1F1F8}", name: "South Sudan" },
  { code: "SD", dial: "+249", flag: "\u{1F1F8}\u{1F1E9}", name: "Sudan" },
  { code: "TZ", dial: "+255", flag: "\u{1F1F9}\u{1F1FF}", name: "Tanzania" },
  { code: "TG", dial: "+228", flag: "\u{1F1F9}\u{1F1EC}", name: "Togo" },
  { code: "TN", dial: "+216", flag: "\u{1F1F9}\u{1F1F3}", name: "Tunisia" },
  { code: "UG", dial: "+256", flag: "\u{1F1FA}\u{1F1EC}", name: "Uganda" },
  { code: "ZM", dial: "+260", flag: "\u{1F1FF}\u{1F1F2}", name: "Zambia" },
  { code: "ZW", dial: "+263", flag: "\u{1F1FF}\u{1F1FC}", name: "Zimbabwe" },
];

const DEFAULT_COUNTRY = AFRICAN_COUNTRIES.find((c) => c.code === "KE")!;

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
  const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [phoneLocal, setPhoneLocal] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.success) {
      const email = (
        document.getElementById("email") as HTMLInputElement | null
      )?.value ?? "";
      router.push(`/verify?email=${encodeURIComponent(email)}`);
    }
  }, [state.success, router]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const filtered = search
    ? AFRICAN_COUNTRIES.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.dial.includes(search)
      )
    : AFRICAN_COUNTRIES;

  return (
    <div>
      <h1 className="mb-2 text-center text-2xl font-bold text-brand-900">
        Join Clutch as a Mechanic
      </h1>
      <p className="mb-6 text-center text-sm text-neutral-500">
        Sign up to start servicing vehicles with Clutch
      </p>

      <form action={formAction} className="space-y-4">
        {/* Hidden input sends full phone with dial code */}
        <input type="hidden" name="phone" value={`${selectedCountry.dial}${phoneLocal.replace(/\D/g, "").replace(/^0+/, "")}`} />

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
            htmlFor="phone-local"
            className="mb-1 block text-sm font-medium text-brand-900"
          >
            Phone Number
          </label>
          <div className="relative flex gap-2" ref={dropdownRef}>
            {/* Country selector */}
            <button
              type="button"
              onClick={() => { setDropdownOpen(!dropdownOpen); setSearch(""); }}
              className="flex shrink-0 items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm transition-colors hover:bg-gray-50 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              <span className="text-lg leading-none">{selectedCountry.flag}</span>
              <span className="text-sm text-brand-900">{selectedCountry.dial}</span>
              <svg className={`h-3.5 w-3.5 text-gray-400 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
            </button>

            {/* Dropdown */}
            {dropdownOpen && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1 min-w-[280px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg sm:right-auto sm:w-72">
                <div className="border-b border-gray-100 p-2">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search country..."
                    autoFocus
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {filtered.map((country) => (
                    <button
                      key={country.code}
                      type="button"
                      onClick={() => {
                        setSelectedCountry(country);
                        setDropdownOpen(false);
                        setSearch("");
                      }}
                      className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors hover:bg-brand-50 ${
                        selectedCountry.code === country.code ? "bg-brand-50 font-medium text-brand-900" : "text-gray-700"
                      }`}
                    >
                      <span className="text-lg leading-none">{country.flag}</span>
                      <span className="flex-1">{country.name}</span>
                      <span className="text-xs text-neutral-500">{country.dial}</span>
                    </button>
                  ))}
                  {filtered.length === 0 && (
                    <div className="px-3 py-4 text-center text-sm text-neutral-500">No country found</div>
                  )}
                </div>
              </div>
            )}

            {/* Phone input */}
            <input
              id="phone-local"
              type="tel"
              required
              autoComplete="tel-national"
              placeholder="712 345 678"
              minLength={6}
              value={phoneLocal}
              onChange={(e) => setPhoneLocal(e.target.value)}
              className="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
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
