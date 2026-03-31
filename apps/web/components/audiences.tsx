import { SectionWrapper } from "./section-wrapper";
import { AnimateIn } from "./animate-in";
import { Button } from "./button";
import { MapPinIcon, WrenchIcon, TruckIcon } from "./icons";
import { SIGNUP_URLS } from "../lib/urls";

const audiences = [
  {
    icon: MapPinIcon,
    title: "For Drivers",
    description: "Get help when you need it, wherever you are.",
    features: [
      "Find verified mechanics nearby in seconds",
      "Transparent pricing — no surprises",
      "Real-time GPS tracking of your mechanic",
      "Agree on pricing upfront — pay your mechanic directly",
    ],
    cta: { label: "Get Started as a Driver", href: SIGNUP_URLS.driver },
  },
  {
    icon: WrenchIcon,
    title: "For Mechanics",
    description: "Grow your business with a steady stream of jobs.",
    features: [
      "Receive job requests directly on your phone",
      "Set your own rates and service area",
      "Get paid directly by the customer — no commission cuts",
      "Build your reputation with verified reviews",
    ],
    cta: { label: "Join as a Mechanic", href: SIGNUP_URLS.mechanic },
  },
  {
    icon: TruckIcon,
    title: "For Fleet Managers",
    description: "Keep your fleet moving with centralized support.",
    features: [
      "Dashboard to manage all vehicle requests",
      "Priority matching with trusted mechanics",
      "Consolidated billing and reporting",
      "Dedicated account manager for enterprise",
    ],
    cta: { label: "Manage Your Fleet", href: SIGNUP_URLS.fleet },
  },
];

export function Audiences() {
  return (
    <SectionWrapper id="audiences">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-brand-900 sm:text-4xl">
          Built for Everyone on the Road
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-neutral-500">
          Whether you drive, fix, or manage — Clutch has you covered.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {audiences.map((audience, i) => (
          <AnimateIn key={audience.title} delay={i * 150}>
          <div
            className="rounded-2xl border border-gray-200 p-5 transition-shadow hover:shadow-lg sm:p-8"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100">
              <audience.icon className="h-6 w-6 text-brand-600" />
            </div>
            <h3 className="mt-6 text-xl font-bold text-brand-900">
              {audience.title}
            </h3>
            <p className="mt-2 text-neutral-500">{audience.description}</p>
            <ul className="mt-6 space-y-3">
              {audience.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-neutral-500">
                  <svg className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Button href={audience.cta.href} variant="primary" size="sm">
                {audience.cta.label}
              </Button>
            </div>
          </div>
          </AnimateIn>
        ))}
      </div>
    </SectionWrapper>
  );
}
