import { CallToAction } from "@/components/landing/cta";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Security } from "@/components/landing/security";
import { Stats } from "@/components/landing/stats";
import { UseCases } from "@/components/landing/use-cases";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <Stats />
      <UseCases />
      <Security />
      <CallToAction />
    </>
  );
}
