"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { verifyEmailAction, sendVerificationCodeAction } from "@clutch/auth/verification";

const RESEND_COUNTDOWN = 60;

export default function VerifyPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const router = useRouter();

  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_COUNTDOWN);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Auto-focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleChange = useCallback(
    (index: number, value: string) => {
      // Only allow single digit
      const digit = value.replace(/\D/g, "").slice(-1);
      const newDigits = [...digits];
      newDigits[index] = digit;
      setDigits(newDigits);
      setError(null);

      // Advance to next input
      if (digit && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [digits]
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace") {
        if (digits[index]) {
          const newDigits = [...digits];
          newDigits[index] = "";
          setDigits(newDigits);
        } else if (index > 0) {
          inputRefs.current[index - 1]?.focus();
        }
      }
    },
    [digits]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
      if (pasted.length === 6) {
        const newDigits = pasted.split("");
        setDigits(newDigits);
        setError(null);
        inputRefs.current[5]?.focus();
      }
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < 6) {
      setError("Please enter all 6 digits");
      return;
    }

    setPending(true);
    setError(null);

    const result = await verifyEmailAction(email, code);

    if (result.error) {
      setError(result.error);
      setPending(false);
    } else {
      setSuccess(true);
      setTimeout(() => {
        // Full page reload to refresh the JWT with emailVerified: true
        window.location.href = "/";
      }, 1000);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    setResending(true);
    setError(null);
    const result = await sendVerificationCodeAction(email);
    setResending(false);
    if (result.error) {
      setError(result.error);
    } else {
      setCountdown(RESEND_COUNTDOWN);
      setDigits(Array(6).fill(""));
      inputRefs.current[0]?.focus();
    }
  };

  return (
    <div>
      <h1 className="mb-2 text-center text-2xl font-bold text-brand-900">
        Verify your email
      </h1>
      <p className="mb-6 text-center text-sm text-neutral-500">
        We sent a 6-digit code to{" "}
        <span className="font-medium text-brand-900">{email}</span>
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex justify-center gap-2">
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              className="h-12 w-10 sm:h-14 sm:w-12 rounded-xl border border-gray-200 bg-white text-center text-xl sm:text-2xl font-bold text-brand-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          ))}
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-700">
            Email verified! Redirecting to dashboard...
          </div>
        )}

        <button
          type="submit"
          disabled={pending || success}
          className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Verifying..." : "Verify"}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-neutral-500">
        {countdown > 0 ? (
          <span>Resend code in {countdown}s</span>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="font-semibold text-brand-500 hover:text-brand-600 disabled:opacity-50"
          >
            {resending ? "Sending..." : "Resend code"}
          </button>
        )}
      </div>

      <p className="mt-4 text-center text-sm text-neutral-500">
        <Link href="/login" className="font-semibold text-brand-500 hover:text-brand-600">
          Back to login
        </Link>
      </p>
    </div>
  );
}
