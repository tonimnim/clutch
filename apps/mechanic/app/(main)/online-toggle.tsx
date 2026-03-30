"use client";

import { useTransition, useState } from "react";
import { toggleOnline } from "./actions";
import { useRouter } from "next/navigation";

export function OnlineToggle({ initialOnline }: { initialOnline: boolean }) {
  const [isOnline, setIsOnline] = useState(initialOnline);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleToggle() {
    const next = !isOnline;

    startTransition(async () => {
      if (next && "geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            await toggleOnline(next, pos.coords.latitude, pos.coords.longitude);
            setIsOnline(next);
            router.refresh();
          },
          async () => {
            // If geolocation fails, toggle without coords
            await toggleOnline(next);
            setIsOnline(next);
            router.refresh();
          }
        );
      } else {
        await toggleOnline(next);
        setIsOnline(next);
        router.refresh();
      }
    });
  }

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-50 ${
        isOnline ? "bg-brand-500" : "bg-gray-300"
      }`}
      role="switch"
      aria-checked={isOnline}
      aria-label={isOnline ? "Go offline" : "Go online"}
    >
      <span
        className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
          isOnline ? "translate-x-7" : "translate-x-1"
        }`}
      />
    </button>
  );
}
