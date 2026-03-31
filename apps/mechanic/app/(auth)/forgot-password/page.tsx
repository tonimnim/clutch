"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { requestPasswordResetAction } from "@clutch/auth/verification";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const result = await requestPasswordResetAction(email);
      if (result.error) {
        setError(result.error);
      } else {
        router.push(`/reset-password?email=${encodeURIComponent(email)}`);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <h1 className="mb-2 text-center text-2xl font-bold text-brand-900">
        Forgot password?
      </h1>
      <p className="mb-6 text-center text-sm text-neutral-500">
        Enter your email and we&apos;ll send you a reset code
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-brand-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Sending..." : "Send Reset Code"}
        </button>
      </form>
    </div>
  );
}
