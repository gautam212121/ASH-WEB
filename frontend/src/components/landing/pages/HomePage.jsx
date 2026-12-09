'use client';
import Hero from "@/components/landing/Hero"
import TrustStrip from "@/components/landing/TrustStrip"
import Problem from "@/components/landing/Problem"
import Solution from "@/components/landing/Solution"
import BeforeAfter from "@/components/landing/BeforeAfter"
import Portfolio from "@/components/landing/Portfolio"
import Testimonials from "@/components/landing/Testimonials"
import Services from "@/components/landing/Services"
import Packages from "@/components/landing/Packages"
import Process from "@/components/landing/Process"
import LeadForm from "@/components/landing/LeadForm"
import FAQ from "@/components/landing/FAQ"
import FinalCTA from "@/components/landing/FinalCTA"

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <Problem />
      <Solution />
      <BeforeAfter />
      <Portfolio />
      <Testimonials />
      <Services />
      <Packages />
      <Process />
      <LeadForm />
      <FAQ />
      <FinalCTA />
    </>
  )
}

