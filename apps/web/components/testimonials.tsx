import { SectionWrapper } from "./section-wrapper";
import { AnimateIn } from "./animate-in";

type Testimonial = {
  quote: string;
  name: string;
  role: "Driver" | "Mechanic" | "Fleet Manager";
  rating: number;
  location: string;
};

const testimonials: Testimonial[] = [
  {
    quote:
      "I got a flat on the Lagos-Ibadan expressway at 9pm. Within 12 minutes a verified mechanic was with me. He changed the tire, I paid him directly, and I was back on the road before my wife even started worrying. Clutch is a lifesaver.",
    name: "Adebayo Ogunlade",
    role: "Driver",
    rating: 5,
    location: "Lagos, Nigeria",
  },
  {
    quote:
      "Before Clutch I relied on word of mouth and waiting at my workshop for customers. Now I get 3-4 calls a week from the app alone. The subscription pays for itself by the second job every month.",
    name: "Samuel Kariuki",
    role: "Mechanic",
    rating: 5,
    location: "Nairobi, Kenya",
  },
  {
    quote:
      "We manage 40 delivery vehicles across Johannesburg. Since onboarding with Clutch, our average fleet downtime from breakdowns dropped by 60%. The real-time tracking means I always know when the mechanic is arriving.",
    name: "Naledi Dlamini",
    role: "Fleet Manager",
    rating: 5,
    location: "Johannesburg, South Africa",
  },
  {
    quote:
      "My alternator died in Lekki traffic. I had no idea what was wrong — just a dead car and hazard lights. The Clutch mechanic diagnosed it on the spot, sourced the part nearby, and had me running in under two hours. Honest pricing too.",
    name: "Chisom Eze",
    role: "Driver",
    rating: 5,
    location: "Lagos, Nigeria",
  },
  {
    quote:
      "I joined Clutch four months ago and my customer base has nearly doubled. The rating system is fair — good work gets rewarded. I have regulars now who specifically request me through the app.",
    name: "Thabo Mokoena",
    role: "Mechanic",
    rating: 5,
    location: "Pretoria, South Africa",
  },
  {
    quote:
      "Broke down on Thika Road during rush hour with my kids in the car. The app showed me the mechanic approaching on the map in real time so I felt safe the entire time. Fixed a coolant hose in 30 minutes. I recommend Clutch to everyone now.",
    name: "Amina Wanjiku",
    role: "Driver",
    rating: 5,
    location: "Nairobi, Kenya",
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`h-4 w-4 ${i < rating ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}`}
          viewBox="0 0 24 24"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

function QuoteIcon() {
  return (
    <svg
      className="h-8 w-8 text-brand-500/20"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M11.3 2.7c-4.2 2.1-7 5.6-7 10 0 3.2 2 5.3 4.5 5.3 2.2 0 3.9-1.7 3.9-3.8 0-2.1-1.5-3.6-3.4-3.8-.2 0-.4 0-.6.1.5-2.1 2.3-4.4 4.5-5.6L11.3 2.7zm10 0c-4.2 2.1-7 5.6-7 10 0 3.2 2 5.3 4.5 5.3 2.2 0 3.9-1.7 3.9-3.8 0-2.1-1.5-3.6-3.4-3.8-.2 0-.4 0-.6.1.5-2.1 2.3-4.4 4.5-5.6L21.3 2.7z" />
    </svg>
  );
}

function RoleBadge({ role }: { role: Testimonial["role"] }) {
  const styles: Record<Testimonial["role"], string> = {
    Driver: "bg-brand-50 text-brand-700",
    Mechanic: "bg-amber-50 text-amber-700",
    "Fleet Manager": "bg-blue-50 text-blue-700",
  };

  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[role]}`}
    >
      {role}
    </span>
  );
}

export function Testimonials() {
  return (
    <SectionWrapper id="testimonials">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-brand-900 sm:text-4xl">
          Loved by Drivers &amp; Mechanics
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-neutral-500">
          Real stories from the people who rely on Clutch every day across
          Africa.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((t, i) => (
          <AnimateIn key={t.name} delay={(i % 3) * 120}>
          <div
            className="group relative rounded-2xl border border-gray-200 bg-white p-4 transition-shadow duration-200 hover:shadow-lg sm:p-6"
          >
            {/* Green accent bar */}
            <div className="absolute left-0 top-6 h-10 w-1 rounded-r-full bg-brand-500/60" />

            <div className="flex items-start justify-between">
              <QuoteIcon />
              <StarRating rating={t.rating} />
            </div>

            <blockquote className="mt-4 text-[0.938rem] leading-relaxed text-neutral-500">
              &ldquo;{t.quote}&rdquo;
            </blockquote>

            <div className="mt-6 flex items-center gap-3 border-t border-gray-100 pt-5">
              {/* Avatar circle with initials */}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-bold text-white">
                {t.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-brand-900">
                    {t.name}
                  </span>
                  <RoleBadge role={t.role} />
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-xs text-neutral-500">
                  <svg
                    className="h-3 w-3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {t.location}
                </div>
              </div>
            </div>
          </div>
          </AnimateIn>
        ))}
      </div>
    </SectionWrapper>
  );
}
