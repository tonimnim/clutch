"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  {
    label: "Home",
    href: "/",
    icon: (active: boolean) => (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke={active ? "currentColor" : "#5E5D59"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
        <path d="M9 21V12h6v9" />
      </svg>
    ),
  },
  {
    label: "Activity",
    href: "/activity",
    icon: (active: boolean) => (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke={active ? "currentColor" : "#5E5D59"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <line x1="8" y1="14" x2="8" y2="14.01" />
        <line x1="12" y1="14" x2="12" y2="14.01" />
        <line x1="16" y1="14" x2="16" y2="14.01" />
        <line x1="8" y1="18" x2="8" y2="18.01" />
        <line x1="12" y1="18" x2="12" y2="18.01" />
      </svg>
    ),
  },
  {
    label: "Profile",
    href: "/profile",
    icon: (active: boolean) => (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke={active ? "currentColor" : "#5E5D59"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M20 21a8 8 0 1 0-16 0" />
      </svg>
    ),
  },
];

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <div className="flex min-h-svh items-start justify-center bg-gray-100 lg:py-8">
      {/* Desktop: sidebar message */}
      <div className="hidden flex-col items-end justify-center pr-10 lg:flex" style={{ minHeight: "calc(100vh - 4rem)" }}>
        <div className="max-w-xs text-right">
          <div className="flex items-center justify-end gap-2 mb-3">
            <span className="text-xl font-bold text-brand-900">Clutch</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500">
              <span className="text-lg font-bold text-white">c</span>
            </div>
          </div>
          <p className="text-sm text-neutral-500 leading-relaxed">
            This app is designed for mobile.
            <br />
            Scan the QR code or open on your phone.
          </p>
          <div className="mt-4 flex h-24 w-24 items-center justify-center rounded-xl border border-gray-200 bg-white ml-auto">
            <span className="text-xs text-neutral-400 text-center">QR code<br />coming soon</span>
          </div>
        </div>
      </div>

      {/* Phone frame */}
      <div className="relative w-full max-w-[430px] min-h-svh lg:min-h-0 lg:h-[85vh] lg:overflow-hidden lg:rounded-[2.5rem] lg:border lg:border-gray-200 lg:shadow-2xl lg:shadow-gray-300/50">
        <div className="flex h-full min-h-svh lg:min-h-0 flex-col bg-gray-50 lg:overflow-y-auto">
          <main className="flex-1 pb-20">{children}</main>

          {/* Bottom tab navigation */}
          <nav className="fixed bottom-0 left-0 right-0 z-50 backdrop-blur-xl backdrop-saturate-200 bg-white/80 border-t border-white/20 pb-[env(safe-area-inset-bottom)] lg:absolute lg:rounded-b-[2.5rem]">
            <div className="mx-auto flex max-w-lg items-center justify-around">
              {tabs.map((tab) => {
                const active = isActive(tab.href);
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`flex flex-1 flex-col items-center gap-0.5 py-2 pt-3 text-xs font-medium transition-colors ${
                      active ? "text-brand-500" : "text-neutral-500"
                    }`}
                  >
                    {tab.icon(active)}
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}
