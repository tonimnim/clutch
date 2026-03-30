import { Button } from "./button";
import { SIGNUP_URLS } from "../lib/urls";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-white">
      {/* Soft gradient orbs */}
      <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-brand-200/40 blur-[120px]" />
      <div className="absolute -bottom-20 right-0 h-[400px] w-[400px] rounded-full bg-brand-100/60 blur-[100px]" />
      <div className="absolute left-1/2 top-1/4 h-[300px] w-[300px] rounded-full bg-brand-300/20 blur-[80px]" />

      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(13,43,31,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(13,43,31,0.5) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-12 px-4 pb-16 pt-16 sm:px-6 sm:pt-20 md:flex-row md:items-center md:gap-12 lg:gap-16 lg:px-8 lg:pb-20 lg:pt-24">
        {/* Left — copy */}
        <div className="flex-1 text-center md:text-left">
          {/* Pill badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
            </span>
            Launching across Africa
          </div>

          <h1 className="mt-8 text-5xl font-extrabold leading-[1.05] tracking-tight text-brand-900 sm:text-6xl lg:text-7xl">
            Never
            <br />
            <span className="bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent">
              stranded.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-neutral-500 md:mx-0">
            Clutch connects you with verified mechanics in minutes.
            Real-time tracking, direct pricing, total peace of mind.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-wrap justify-center gap-3 md:justify-start">
            <Button href={SIGNUP_URLS.driver} variant="primary" size="lg">
              I&apos;m a Driver
              <svg className="ml-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
            </Button>
            <Button href={SIGNUP_URLS.mechanic} variant="dark" size="lg">
              I&apos;m a Mechanic
            </Button>
          </div>

          {/* Trust stats */}
          <div className="mt-10 flex flex-wrap justify-center gap-8 border-t border-brand-900/10 pt-6 md:justify-start">
            {[
              { value: "500+", label: "Mechanics" },
              { value: "<15m", label: "Response" },
              { value: "4.9★", label: "Rating" },
            ].map((stat) => (
              <div key={stat.label} className="text-center md:text-left">
                <div className="text-xl font-bold text-brand-900">{stat.value}</div>
                <div className="text-xs font-medium tracking-wide text-neutral-500 uppercase">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — floating UI cards on dark panel */}
        <div className="relative mx-auto hidden h-[480px] w-full max-w-sm flex-1 md:block lg:max-w-md">
          {/* Phone frame — dark green */}
          <div className="absolute inset-x-8 top-0 bottom-8 rounded-[2.5rem] border border-brand-800/50 bg-gradient-to-b from-brand-900 to-brand-800 shadow-2xl shadow-brand-900/30">
            {/* Status bar */}
            <div className="flex items-center justify-between px-8 pt-5 text-xs font-medium text-white/50">
              <span>9:41</span>
              <div className="flex gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-white/30" />
                <div className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <div className="h-2.5 w-2.5 rounded-full bg-white/40" />
              </div>
            </div>

            {/* Map placeholder */}
            <div className="mx-6 mt-4 rounded-2xl border border-white/5 bg-white/[0.05] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/20">
                  <svg className="h-5 w-5 text-brand-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">Finding mechanics...</div>
                  <div className="text-xs text-brand-400/60">Searching within 5km</div>
                </div>
              </div>
              {/* Map dots */}
              <div className="mt-4 grid grid-cols-6 gap-2">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-1.5 rounded-full"
                    style={{
                      backgroundColor: [2, 5, 7, 10].includes(i)
                        ? "rgba(29,158,117,0.5)"
                        : "rgba(255,255,255,0.06)",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Floating card — mechanic match */}
          <div className="absolute -left-4 bottom-32 z-10 w-72 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-bold text-white shadow-lg shadow-brand-500/30">
                JM
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-brand-900">James Mwangi</div>
                <div className="flex items-center gap-1 text-xs text-neutral-500">
                  <svg className="h-3 w-3 fill-amber-400 text-amber-400" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
                  4.9 &middot; 127 jobs
                </div>
              </div>
              <div className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600">
                2 min
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <div className="flex-1 rounded-lg bg-brand-500 py-2 text-center text-xs font-semibold text-white shadow-md shadow-brand-500/25">
                Accept
              </div>
              <div className="flex-1 rounded-lg border border-gray-200 py-2 text-center text-xs font-medium text-neutral-500">
                Details
              </div>
            </div>
          </div>

          {/* Floating card — tracking status */}
          <div className="absolute -right-2 top-16 z-10 rounded-2xl border border-gray-200 bg-white px-5 py-3.5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-brand-50">
                <svg className="h-4 w-4 text-brand-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-brand-400" />
                </span>
              </div>
              <div>
                <div className="text-xs font-semibold text-brand-900">En route</div>
                <div className="text-[11px] text-neutral-500">Arriving in 2 min</div>
              </div>
            </div>
          </div>

          {/* Floating card — verified badge */}
          <div className="absolute -left-6 top-24 z-10 flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 shadow-lg">
            <svg className="h-4 w-4 text-brand-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg>
            <span className="text-xs font-semibold text-brand-900">Verified</span>
          </div>

          {/* Floating card — job complete */}
          <div className="absolute bottom-8 right-4 z-10 rounded-2xl border border-gray-200 bg-white px-5 py-3 shadow-xl">
            <div className="flex items-center gap-2">
              <svg className="h-4 w-4 text-brand-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="m9 11 3 3L22 4" /></svg>
              <div className="text-xs font-semibold text-brand-900">Job Complete</div>
            </div>
            <div className="mt-1.5 text-[11px] text-neutral-500">Tire replaced successfully</div>
            <div className="mt-2 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <svg key={s} className="h-3 w-3 fill-amber-400 text-amber-400" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
              ))}
              <span className="ml-1 text-[11px] text-neutral-500">Rate your mechanic</span>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
