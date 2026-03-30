import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { Audiences } from "@/components/audiences";
import { TrustSafety } from "@/components/trust-safety";
import { Stats } from "@/components/stats";
import { Testimonials } from "@/components/testimonials";
import { FAQ } from "@/components/faq";
import { CtaSection } from "@/components/cta-section";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <Audiences />
        <TrustSafety />
        <Stats />
        <Testimonials />
        <FAQ />
        <CtaSection />
      </main>
      <Footer />
    </>
  );
}
