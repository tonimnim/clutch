import { SectionWrapper } from "./section-wrapper";
import { AnimateIn } from "./animate-in";
import { MapPinIcon, WrenchIcon, CheckCircleIcon } from "./icons";

const steps = [
  {
    number: "01",
    title: "Request Help",
    description: "Drop a pin or describe your issue. We find verified mechanics near you instantly.",
    icon: MapPinIcon,
  },
  {
    number: "02",
    title: "Get Matched",
    description: "Review profiles, ratings, and transparent pricing. Accept the best match for your needs.",
    icon: WrenchIcon,
  },
  {
    number: "03",
    title: "Back on the Road",
    description: "Track your mechanic in real time. Pay securely through the app when the job is done.",
    icon: CheckCircleIcon,
  },
];

export function HowItWorks() {
  return (
    <SectionWrapper id="how-it-works" className="bg-brand-50/50">
      <AnimateIn>
        <div className="text-center">
          <h2 className="text-3xl font-bold text-brand-900 sm:text-4xl">
            How It Works
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-neutral-500">
            Three simple steps to get back on the road.
          </p>
        </div>
      </AnimateIn>

      <div className="mt-10 grid gap-8 sm:grid-cols-3">
        {steps.map((step, i) => (
          <AnimateIn key={step.number} delay={i * 150}>
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100">
                <step.icon className="h-8 w-8 text-brand-600" />
              </div>
              <div className="mt-4 text-sm font-bold text-brand-500">{step.number}</div>
              <h3 className="mt-2 text-xl font-bold text-brand-900">{step.title}</h3>
              <p className="mt-3 text-neutral-500">{step.description}</p>
            </div>
          </AnimateIn>
        ))}
      </div>
    </SectionWrapper>
  );
}
