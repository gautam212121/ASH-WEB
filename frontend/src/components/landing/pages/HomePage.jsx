'use client';
import Hero from "@/components/landing/Hero"
import TrustStrip from "@/components/landing/TrustStrip"
import Portfolio from "@/components/landing/Portfolio"
import Services from "@/components/landing/Services"
import Packages from "@/components/landing/Packages"
import Testimonials from "@/components/landing/Testimonials"
import Process from "@/components/landing/Process"
import LeadForm from "@/components/landing/LeadForm"
import FAQ from "@/components/landing/FAQ"
import FinalCTA from "@/components/landing/FinalCTA"

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <Portfolio />
      <Services />
      <Packages />
      <Testimonials />
      <Process />
      <LeadForm />
      <FAQ />
      <FinalCTA />
    </>
  )
}
