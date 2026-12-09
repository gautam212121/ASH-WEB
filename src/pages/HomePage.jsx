import Hero from "../components/Hero"
import TrustStrip from "../components/TrustStrip"
import Problem from "../components/Problem"
import Solution from "../components/Solution"
import BeforeAfter from "../components/BeforeAfter"
import Portfolio from "../components/Portfolio"
import Testimonials from "../components/Testimonials"
import Services from "../components/Services"
import Packages from "../components/Packages"
import Process from "../components/Process"
import LeadForm from "../components/LeadForm"
import FAQ from "../components/FAQ"
import FinalCTA from "../components/FinalCTA"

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

