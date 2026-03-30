"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getSubscriptionInfo,
  subscribe,
  type SubscribeState,
} from "./actions";

type PaymentMethod = "mpesa" | "momo";

type SubscriptionRecord = {
  id: string;
  amount: number;
  currency: string;
  paymentMethod: "mpesa" | "momo";
  paymentReference: string | null;
  startsAt: Date;
  expiresAt: Date;
  createdAt: Date;
};

type ProfileInfo = {
  subscriptionStatus: "active" | "inactive" | "expired";
  subscriptionExpiresAt: Date | null;
};

const initialState: SubscribeState = {};

export default function SubscriptionPage() {
  const [state, formAction, pending] = useActionState(subscribe, initialState);
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileInfo | null>(null);
  const [history, setHistory] = useState<SubscriptionRecord[]>([]);
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("mpesa");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSubscriptionInfo().then(({ profile: p, history: h, user }) => {
      if (p) {
        setProfile({
          subscriptionStatus: p.subscriptionStatus as ProfileInfo["subscriptionStatus"],
          subscriptionExpiresAt: p.subscriptionExpiresAt,
        });
      }
      setHistory(h as unknown as SubscriptionRecord[]);
      if (user?.phone) {
        setPhone(user.phone);
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (state.success) {
      // Reload data to reflect new subscription
      getSubscriptionInfo().then(({ profile: p, history: h }) => {
        if (p) {
          setProfile({
            subscriptionStatus: p.subscriptionStatus as ProfileInfo["subscriptionStatus"],
            subscriptionExpiresAt: p.subscriptionExpiresAt,
          });
        }
        setHistory(h as unknown as SubscriptionRecord[]);
      });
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

  const isActive = profile?.subscriptionStatus === "active";
  const expiryDate = profile?.subscriptionExpiresAt
    ? new Date(profile.subscriptionExpiresAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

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
        <h1 className="text-lg font-bold text-brand-900">Subscription</h1>
      </div>

      {/* Status Banner */}
      <div className="px-4 pt-6">
        {isActive ? (
          <div className="rounded-2xl bg-green-50 border border-green-200 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-500">
                <svg
                  className="h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 12.75l6 6 9-13.5"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-green-800">
                  Subscription Active
                </p>
                {expiryDate && (
                  <p className="text-xs text-green-600">
                    Active until {expiryDate}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500">
                <svg
                  className="h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-red-800">
                  Subscribe to go online
                </p>
                <p className="text-xs text-red-600">
                  A subscription is required to receive job requests.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Payment Form */}
      <div className="mt-6 px-4">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-1 text-base font-bold text-brand-900">
            {isActive ? "Renew Subscription" : "Subscribe Now"}
          </h2>
          <p className="mb-6 text-sm text-neutral-500">
            $2/month (KES 300 / NGN 3,000 / ZAR 40)
          </p>

          {state.success && (
            <div className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
              Payment initiated successfully! Your subscription is now active.
            </div>
          )}

          {state.error && (
            <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {state.error}
            </div>
          )}

          <form action={formAction} className="space-y-5">
            {/* Payment Method */}
            <div>
              <label className="mb-3 block text-sm font-medium text-brand-900">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("mpesa")}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 px-4 py-4 transition-colors ${
                    paymentMethod === "mpesa"
                      ? "border-brand-500 bg-brand-50"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      paymentMethod === "mpesa"
                        ? "bg-brand-500"
                        : "bg-gray-100"
                    }`}
                  >
                    <span
                      className={`text-xs font-bold ${
                        paymentMethod === "mpesa"
                          ? "text-white"
                          : "text-gray-600"
                      }`}
                    >
                      M
                    </span>
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      paymentMethod === "mpesa"
                        ? "text-brand-900"
                        : "text-gray-600"
                    }`}
                  >
                    M-Pesa
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("momo")}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 px-4 py-4 transition-colors ${
                    paymentMethod === "momo"
                      ? "border-brand-500 bg-brand-50"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      paymentMethod === "momo"
                        ? "bg-brand-500"
                        : "bg-gray-100"
                    }`}
                  >
                    <span
                      className={`text-xs font-bold ${
                        paymentMethod === "momo"
                          ? "text-white"
                          : "text-gray-600"
                      }`}
                    >
                      MTN
                    </span>
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      paymentMethod === "momo"
                        ? "text-brand-900"
                        : "text-gray-600"
                    }`}
                  >
                    MTN MoMo
                  </span>
                </button>
              </div>
              <input
                type="hidden"
                name="paymentMethod"
                value={paymentMethod}
              />
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor="phone"
                className="mb-1 block text-sm font-medium text-brand-900"
              >
                Phone Number for Payment
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+254 712 345 678"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
              <p className="mt-1 text-xs text-neutral-500">
                You will receive a payment prompt on this number.
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? "Processing..." : "Pay Now - $2.00"}
            </button>
          </form>
        </div>
      </div>

      {/* Payment History */}
      <div className="mt-6 px-4">
        <h3 className="mb-3 text-sm font-semibold text-brand-900">
          Payment History
        </h3>
        {history.length > 0 ? (
          <div className="space-y-2">
            {history.map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm"
              >
                <div>
                  <p className="text-sm font-medium text-brand-900">
                    ${(record.amount / 100).toFixed(2)} {record.currency}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {record.paymentMethod === "mpesa" ? "M-Pesa" : "MTN MoMo"}{" "}
                    &middot;{" "}
                    {new Date(record.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-neutral-500">
                    Expires{" "}
                    {new Date(record.expiresAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white px-4 py-8 text-center shadow-sm">
            <p className="text-sm text-neutral-500">No payment history yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
