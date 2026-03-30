import { SectionWrapper } from "./section-wrapper";

const stats = [
  { value: "500+", label: "Verified Mechanics" },
  { value: "12", label: "Cities" },
  { value: "10,000+", label: "Jobs Resolved" },
  { value: "< 15 min", label: "Avg Response Time" },
];

export function Stats() {
  return (
    <SectionWrapper>
      <div className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <div className="text-3xl font-extrabold text-brand-500 sm:text-4xl lg:text-5xl">
              {stat.value}
            </div>
            <div className="mt-2 text-sm font-medium text-neutral-500">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
}
