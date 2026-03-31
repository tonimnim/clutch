import { AnimateIn } from "./animate-in";
import { SIGNUP_URLS } from "../lib/urls";

export function CtaSection() {
  return (
    <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700">
      <div className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 sm:py-20 lg:px-8">
        <AnimateIn>
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to never be stranded again?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-brand-300">
            Join thousands of drivers and mechanics already using Clutch across Africa.
          </p>
        </AnimateIn>
        <AnimateIn delay={200}>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <a
            href={SIGNUP_URLS.driver}
            className="inline-flex w-full items-center justify-center rounded-full bg-white px-6 py-3 text-base font-semibold text-brand-900 shadow-md transition-colors hover:bg-brand-50 sm:w-auto sm:px-8 sm:py-4 sm:text-lg"
          >
            I&apos;m a Driver
          </a>
          <a
            href={SIGNUP_URLS.mechanic}
            className="inline-flex w-full items-center justify-center rounded-full border-2 border-white/30 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto sm:px-8 sm:py-4 sm:text-lg"
          >
            I&apos;m a Mechanic
          </a>
        </div>
        </AnimateIn>
      </div>
    </section>
  );
}
