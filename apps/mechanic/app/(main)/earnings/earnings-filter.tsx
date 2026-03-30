"use client";

import { useRouter } from "next/navigation";
import type { EarningsPeriod } from "./actions";

const periods: { value: EarningsPeriod; label: string }[] = [
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "all", label: "All Time" },
];

export function EarningsFilter({
  currentPeriod,
}: {
  currentPeriod: EarningsPeriod;
}) {
  const router = useRouter();

  return (
    <div className="mb-6 flex gap-2">
      {periods.map((p) => (
        <button
          key={p.value}
          onClick={() => router.push(`/earnings?period=${p.value}`)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            currentPeriod === p.value
              ? "bg-brand-500 text-white"
              : "bg-white text-neutral-500 shadow-sm hover:bg-gray-50"
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
