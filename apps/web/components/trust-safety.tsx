import { AnimateIn } from "./animate-in";
import { ShieldCheckIcon, MapPinIcon, WalletIcon, StarIcon } from "./icons";

const signals = [
  {
    icon: ShieldCheckIcon,
    title: "Verified Mechanics",
    description: "Background-checked, skill-tested, and verified before joining.",
    number: "01",
  },
  {
    icon: MapPinIcon,
    title: "Live GPS Tracking",
    description: "Watch your mechanic approach in real time on the map.",
    number: "02",
  },
  {
    icon: WalletIcon,
    title: "Direct Payments",
    description: "Pay your mechanic directly. No middleman, no hidden fees.",
    number: "03",
  },
  {
    icon: StarIcon,
    title: "Ratings & Reviews",
    description: "Two-way ratings keep quality high and trust transparent.",
    number: "04",
  },
];

export function TrustSafety() {
  return (
    <section className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">
              Trust & Safety
            </p>
            <h2 className="mt-2 text-3xl font-bold text-brand-900 sm:text-4xl">
              Built on layers of protection
            </h2>
          </div>
          <p className="max-w-sm text-sm text-neutral-500">
            Every interaction on Clutch is designed to keep drivers and mechanics safe and accountable.
          </p>
        </div>

        {/* Divider */}
        <div className="mt-8 h-px bg-gray-200" />

        {/* 4-col features */}
        <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-gray-200 bg-gray-200 sm:grid-cols-2 lg:grid-cols-4">
          {signals.map((signal, i) => (
            <AnimateIn
              key={signal.title}
              delay={i * 100}
              className="relative bg-white p-6 transition-colors hover:bg-brand-50/40"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
                  <signal.icon className="h-5 w-5 text-brand-500" />
                </div>
                <span className="text-2xl font-bold text-gray-100">
                  {signal.number}
                </span>
              </div>

              <h3 className="mt-5 text-sm font-semibold text-brand-900">
                {signal.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">
                {signal.description}
              </p>
            </AnimateIn>
          ))}
        </div>
      </div>
    </section>
  );
}
