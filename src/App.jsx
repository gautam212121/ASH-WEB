import { LanguageProvider } from "./LanguageContext"
import { RouterProvider, useRouter } from "./router"
import Header from "./components/Header"
import Footer from "./components/Footer"
import WhatsAppFloat from "./components/WhatsAppFloat"

// Page Components
import HomePage from "./pages/HomePage"
import ServicesPage from "./pages/ServicesPage"
import PortfolioPage from "./pages/PortfolioPage"
import PricingPage from "./pages/PricingPage"
import TestimonialsPage from "./pages/TestimonialsPage"
import ProcessPage from "./pages/ProcessPage"
import FAQPage from "./pages/FAQPage"
import ContactPage from "./pages/ContactPage"
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage"
import TermsPage from "./pages/TermsPage"
import RefundPolicyPage from "./pages/RefundPolicyPage"

function PageRouter() {
  const { currentPath } = useRouter()

  // Match routes cleanly (handling trailing slashes & variations)
  const path = currentPath.toLowerCase().replace(/\/+$/, "") || "/"

  switch (path) {
    case "/services":
      return <ServicesPage />

    case "/portfolio":
    case "/case-studies":
      return <PortfolioPage />

    case "/packages":
    case "/pricing":
      return <PricingPage />

    case "/reviews":
    case "/testimonials":
      return <TestimonialsPage />

    case "/process":
    case "/how-it-works":
      return <ProcessPage />

    case "/faq":
      return <FAQPage />

    case "/contact":
    case "/audit":
      return <ContactPage />

    case "/privacy-policy":
    case "/privacy":
      return <PrivacyPolicyPage />

    case "/terms-of-service":
    case "/terms":
      return <TermsPage />

    case "/refund-policy":
    case "/refund":
      return <RefundPolicyPage />

    case "/":
    default:
      return <HomePage />
  }
}

export default function App() {
  return (
    <LanguageProvider>
      <RouterProvider>
        <div className="min-h-screen overflow-x-hidden bg-white text-slate-800 flex flex-col justify-between">
          <Header />
          <main className="flex-1">
            <PageRouter />
          </main>
          <Footer />
          <WhatsAppFloat />
        </div>
      </RouterProvider>
    </LanguageProvider>
  )
}
