'use client';
import { CheckCircle2, ArrowRight, Zap, Smartphone, Globe, ShoppingBag, RefreshCw, MessageCircle } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { buildWhatsAppUrl } from "@/lib/data"
import LeadForm from "@/components/landing/LeadForm"

export default function ServicesPage() {
  const { lang, t } = useLanguage()

  const detailedServices = [
    {
      id: "small-business",
      icon: Globe,
      title: lang === "hi" ? "स्मॉल बिजनेस वेबसाइट डिजाइन" : "Small Business Website Design",
      badge: "₹4,999 One-Time",
      desc: lang === "hi"
        ? "छोटे व्यापारियों, दुकानों और स्टार्टअप्स के लिए 3-5 दिन में तैयार होने वाली आधुनिक और फास्ट बिजनेस वेबसाइट।"
        : "Fast, conversion-engineered business websites delivered in 3–5 working days for small shops, clinics, and startups.",
      deliverables: [
        "100% Mobile & Tablet Responsive Layout",
        "Direct 1-Tap WhatsApp Lead Integration",
        "Google Maps & Local Business Address Sync",
        "Structured Contact & Inbound Lead Form",
        "Basic On-Page SEO & Google Search Indexing",
        "100% Source Code & Domain Ownership"
      ]
    },
    {
      id: "local-business",
      icon: Smartphone,
      title: lang === "hi" ? "लोकल सर्विस कंपनी पोर्टल्स" : "Local Service Company Portals",
      badge: "High Conversion",
      desc: lang === "hi"
        ? "इलेक्ट्रीशियन, प्लंबर, कार रिपेयर, क्लीनिंग और होम सर्विसेज के लिए फोन कॉल और WhatsApp बुकिंग वाली वेबसाइट।"
        : "Turn local search traffic into inbound phone calls and instant WhatsApp bookings for local service providers.",
      deliverables: [
        "Click-to-Call & WhatsApp Direct Triggers",
        "Local Area Service Pages (Target Specific Pin Codes)",
        "Service Rate Card & Pricing Estimator",
        "Customer Reviews & Trust Badges Section",
        "Fast Mobile Loading (<1.2s)",
        "Google My Business Profile Optimization"
      ]
    },
    {
      id: "landing-pages",
      icon: Zap,
      title: lang === "hi" ? "हाई-कन्वर्टिंग एड लैंडिंग पेज" : "High-Converting Ad Landing Pages",
      badge: "Meta & Google Ads",
      desc: lang === "hi"
        ? "Meta Ads aur Google Ads ke liye vishesh roop se design kiye gaye single-page funnels jo ad spend par maximum leads dete hain."
        : "Single-page conversion funnels engineered to convert paid ad clicks from Facebook, Instagram, and Google Ads into paying clients.",
      deliverables: [
        "Above-The-Fold Value Proposition & High-Contrast CTAs",
        "Frictionless 4-Field Lead Capture Form",
        "Meta Pixel, Google Tag & CAPI Event Integration",
        "A/B Testing Ready Modular Component Layout",
        "Sub-1.2s Core Web Vitals Speed Score",
        "High-Trust Video/Photo Proof Modules"
      ]
    },
    {
      id: "ecommerce",
      icon: ShoppingBag,
      title: lang === "hi" ? "ई-कॉमर्स व ऑनलाइन स्टोर" : "E-Commerce & Online Stores",
      badge: "Full Payment Gateway",
      desc: lang === "hi"
        ? "बिना किसी कोडिंग के अपने प्रोडक्ट्स ऑनलाइन बेचें। Razorpay, PhonePe और UPI पेमेंट इंटीग्रेशन के साथ।"
        : "Launch a mobile-first digital storefront with instant UPI checkout, order management, and automated customer notifications.",
      deliverables: [
        "Unlimited Product Catalog with Categories & Variants",
        "Instant Razorpay / PhonePe / UPI Checkout",
        "Direct 1-Tap WhatsApp Order Placement Option",
        "Automated Order Invoices & Customer Confirmation",
        "Inventory & Stock Management Dashboard",
        "Cart Abandonment & Mobile Touch Optimization"
      ]
    },
    {
      id: "redesign",
      icon: RefreshCw,
      title: lang === "hi" ? "वेबसाइट रीडिजाइन व स्पीड अप" : "Website Redesign & Speed Up",
      badge: "Performance Boost",
      desc: lang === "hi"
        ? "पुरानी, धीमी या बिगड़ी हुई वेबसाइट को आधुनिक, आकर्षक और सुपर-फास्ट वेब पोर्टल में बदलें।"
        : "Transform slow, outdated WordPress or legacy websites into modern, ultra-fast platforms that command premium client trust.",
      deliverables: [
        "Complete Visual & Brand Identity Modernization",
        "PageSpeed Optimization (90+ Google Mobile Score)",
        "Mobile Navigation & Thumb Zone Architecture",
        "SEO Preservation (301 Redirects & URL Integrity)",
        "Modern Security Headers & SSL Encryption",
        "Database Cleanup & Code Minification"
      ]
    }
  ]

  return (
    <div className="pt-28 pb-16">
      {/* Page Header */}
      <section className="bg-gradient-to-b from-slate-50 via-white to-white py-14 border-b border-slate-200">
        <div className="container-custom text-center max-w-3xl mx-auto">
          <span className="section-tag">
            {lang === "hi" ? "हमारी विशेषज्ञता" : "Enterprise Capabilities"}
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
            {lang === "hi" ? "भारत में प्रोफेशनल वेबसाइट" : "Website Development & Design"}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {lang === "hi" ? "डेवलपमेंट सर्विसेज" : "Services Across India"}
            </span>
          </h1>
          <p className="section-subtitle mx-auto mt-4">
            {lang === "hi"
              ? "छोटे बिजनेसेस, लोकल स्टोर्स और महत्वाकांक्षी स्टार्टअप्स के लिए तैयार की गई हाई-कन्वर्टिंग वेबसाइट्स। 3-5 दिन में डिलीवरी।"
              : "Bespoke digital architecture engineered to turn Google searches, Meta ad traffic, and direct visitors into paying clients."}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#contact" className="btn btn-primary btn-md rounded-xl">
              <span>Book Free Strategy Audit</span>
              <ArrowRight size={16} className="ml-1" />
            </a>
            <a
              href={buildWhatsAppUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-md rounded-xl"
            >
              <MessageCircle size={16} />
              <span>WhatsApp Strategy Line</span>
            </a>
          </div>
        </div>
      </section>

      {/* Deep-Dive Service Blocks */}
      <section className="py-16">
        <div className="container-custom space-y-12 max-w-5xl">
          {detailedServices.map((srv, idx) => {
            const Icon = srv.icon
            return (
              <div
                key={srv.id}
                id={srv.id}
                className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-xs hover:shadow-xl transition-all duration-300"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div className="flex items-center gap-3.5">
                    <div className="w-13 h-13 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                      <Icon size={24} />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        Capability 0{idx + 1}
                      </span>
                      <h2 className="text-2xl font-display font-bold text-slate-900 mt-1">
                        {srv.title}
                      </h2>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl w-fit">
                    {srv.badge}
                  </span>
                </div>

                <p className="mt-5 text-slate-600 text-sm sm:text-base leading-relaxed">
                  {srv.desc}
                </p>

                <div className="mt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                    What&apos;s Included in This Package:
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {srv.deliverables.map((del, dIdx) => (
                      <div key={dIdx} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                        <span>{del}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-slate-500 font-medium">
                    ⚡ Guaranteed 3–5 Days Turnaround • 100% Code Ownership
                  </span>
                  <a
                    href="#contact"
                    className="btn btn-primary btn-sm rounded-xl font-semibold"
                  >
                    <span>Request Custom Proposal</span>
                    <ArrowRight size={14} className="ml-1" />
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Embedded Lead Capture */}
      <LeadForm />
    </div>
  )
}

