'use client';
import Hero from "@/components/landing/Hero"
import TrustStrip from "@/components/landing/TrustStrip"
import Services from "@/components/landing/Services"
import IndustriesTech from "@/components/landing/IndustriesTech"
import Portfolio from "@/components/landing/Portfolio"
import Process from "@/components/landing/Process"
import LeadForm from "@/components/landing/LeadForm"
import FAQ from "@/components/landing/FAQ"
import FinalCTA from "@/components/landing/FinalCTA"

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <Services />
      <IndustriesTech />
      <Portfolio />
      <Process />
      <LeadForm />
      <FAQ />
      <FinalCTA />
    </>
  )
}
