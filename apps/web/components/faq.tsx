"use client";

import { useState } from "react";

type FaqItem = {
  question: string;
  answer: string;
  category: "Drivers" | "Mechanics" | "General";
};

const faqs: FaqItem[] = [
  // For Drivers
  {
    question: "How does Clutch work?",
    answer:
      "It\u2019s simple. Open the Clutch app, describe your issue or select a service, and we\u2019ll instantly match you with a verified mechanic nearby. Track their arrival in real time on the map, get your vehicle serviced, and pay the mechanic directly once the job is done.",
    category: "Drivers",
  },
  {
    question: "Is Clutch free for drivers?",
    answer:
      "Yes \u2014 Clutch is completely free to download and use for drivers. You only pay the mechanic directly for the service they provide. Clutch never adds fees or takes a cut from your transaction.",
    category: "Drivers",
  },
  {
    question: "How fast will a mechanic arrive?",
    answer:
      "Most mechanics arrive in under 15 minutes, though exact times depend on your location and mechanic availability. You\u2019ll see a live ETA and can track your mechanic\u2019s location on the map in real time as they head your way.",
    category: "Drivers",
  },
  {
    question: "How do I know the mechanic is trustworthy?",
    answer:
      "Every mechanic on Clutch goes through a rigorous verification process, including identity checks, credential validation, and background screening. You can also see their ratings, reviews from other drivers, and completed job count before accepting a match.",
    category: "Drivers",
  },
  // For Mechanics
  {
    question: "How do I join Clutch as a mechanic?",
    answer:
      "Download the Clutch Mechanic app, create your profile, and submit your credentials for verification. Once your background check and skill assessment are approved, you\u2019ll start receiving job requests from drivers in your area.",
    category: "Mechanics",
  },
  {
    question: "How much does it cost for mechanics?",
    answer:
      "Clutch operates on an affordable subscription model. Mechanics pay a low monthly fee to access job requests through the platform. There are flexible plans to suit different budgets, and the subscription typically pays for itself within the first few jobs.",
    category: "Mechanics",
  },
  {
    question: "Do I set my own rates as a mechanic?",
    answer:
      "Absolutely. You have full control over your pricing. Clutch does not take a percentage or commission from your earnings \u2014 what the driver pays you is 100% yours. You and the driver agree on the price before any work begins.",
    category: "Mechanics",
  },
  // General
  {
    question: "What cities is Clutch available in?",
    answer:
      "Clutch is currently expanding across major cities in Nigeria, Kenya, and South Africa. We\u2019re growing fast and adding new cities regularly. Check the app for the most up-to-date list of supported locations in your area.",
    category: "General",
  },
  {
    question: "What types of services are available?",
    answer:
      "Clutch covers a wide range of roadside and automotive services, including flat tire changes, battery jump-starts, towing, engine diagnostics, oil changes, brake repairs, and general mechanical repairs. More service categories are added as we grow.",
    category: "General",
  },
  {
    question: "How do I contact support?",
    answer:
      "You can reach our support team through the in-app live chat for the fastest response. We\u2019re also available via email and WhatsApp. Our team is here to help with any questions, issues, or feedback you might have.",
    category: "General",
  },
];

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-5 w-5 shrink-0 text-brand-500 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CategoryBadge({ category }: { category: FaqItem["category"] }) {
  const styles: Record<FaqItem["category"], string> = {
    Drivers: "bg-brand-50 text-brand-700",
    Mechanics: "bg-amber-50 text-amber-700",
    General: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[category]}`}
    >
      {category}
    </span>
  );
}

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  function toggle(index: number) {
    setOpenIndex(openIndex === index ? null : index);
  }

  return (
    <section
      id="faq"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20"
    >
      {/* Heading */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-brand-900 sm:text-4xl">
          Frequently Asked Questions
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-neutral-500">
          Everything you need to know about Clutch.
        </p>
      </div>

      {/* Accordion */}
      <div className="mx-auto mt-10 max-w-3xl divide-y divide-gray-200">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;

          return (
            <div key={index}>
              <button
                type="button"
                onClick={() => toggle(index)}
                className="flex w-full items-center justify-between gap-3 py-4 text-left transition-colors duration-150 hover:bg-gray-50/60 sm:gap-4 sm:py-5"
                aria-expanded={isOpen}
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0 sm:flex-nowrap sm:gap-3">
                  <CategoryBadge category={faq.category} />
                  <span className="w-full text-sm font-semibold text-brand-900 sm:w-auto sm:text-base">
                    {faq.question}
                  </span>
                </div>
                <ChevronIcon open={isOpen} />
              </button>

              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="pb-5 text-[0.938rem] leading-relaxed text-neutral-500 sm:pb-6">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
