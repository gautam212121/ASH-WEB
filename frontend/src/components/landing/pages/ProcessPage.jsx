'use client';
import { CheckCircle2, Clock, Sparkles, ArrowRight, ShieldCheck, FileCheck, Layers, Rocket, PhoneCall } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { buildWhatsAppUrl } from "@/lib/data"
import LeadForm from "@/components/landing/LeadForm"

export default function ProcessPage() {
  const { lang, t } = useLanguage()
  const proc = t.process

  const detailedSteps = [
    {
      num: "01",
      icon: PhoneCall,
      title: lang === "hi" ? "1. फ्री बिजनेस ऑडिट व स्ट्रैटेजी कॉल" : "1. Free Business Audit & Strategy Call",
      time: "Day 1 (Within 15 Mins)",
      desc: lang === "hi"
        ? "हम आपके बिजनेस मॉडल, टारगेट ग्राहकों और प्रतिस्पर्धियों का विश्लेषण करते हैं ताकि सही वेबसाइट आर्किटेक्चर तय किया जा सके।"
        : "We analyze your business model, customer acquisition flow, and local competitors to map out high-converting page structures.",
      deliverables: [
        lang === "hi" ? "फ्री कॉम्पिटिटर ऑडिट रिपोर्ट" : "Free Competitor & Keyword Audit",
        lang === "hi" ? "लीड कन्वर्जन स्ट्रैटेजी की सिफारिश" : "Lead Conversion Wireframe Concept",
        lang === "hi" ? "100% पारदर्शी कोटेशन और स्कोप" : "Zero Obligation Fixed-Fee Quotation"
      ]
    },
    {
      num: "02",
      icon: FileCheck,
      title: lang === "hi" ? "2. फिक्स स्कोप और एडवांस माइलस्टोन" : "2. Scope Agreement & Milestone Advance",
      time: "Day 1",
      desc: lang === "hi"
        ? "कोई छिपा हुआ खर्च नहीं। हम स्पष्ट स्कोप दस्तावेज तैयार करते हैं जिसमें पेज काउंट, फीचर्स और डिलीवरी की तारीख तय होती है।"
        : "You receive an itemized project scope agreement outlining exact page count, feature checklist, and delivery deadlines.",
      deliverables: [
        lang === "hi" ? "हस्ताक्षरित प्रोजेक्ट स्कोप शीट" : "Formal Scope & Milestone Document",
        lang === "hi" ? "माइलस्टोन आधारित सुरक्षित भुगतान" : "Safe Milestone Advance Protection",
        lang === "hi" ? "कंटेंट और ब्रांडिंग चेकलिस्ट" : "Simple Content & Brand Asset Checklist"
      ]
    },
    {
      num: "03",
      icon: Layers,
      title: lang === "hi" ? "3. मॉडर्न UI/UX डिजाइन और रिव्यू" : "3. Mobile-First UI/UX Prototype Review",
      time: "Day 2",
      desc: lang === "hi"
        ? "हमारी सीनियर डिजाइन टीम आपके ब्रांड रंगों, हाई-कन्वर्टिंग बटन्स और मोबाइल स्क्रीन के हिसाब से मॉकअप तैयार करती है।"
        : "Our UI/UX team creates modern responsive layouts tailored for thumb-navigation, high-contrast CTAs, and clear visual hierarchy.",
      deliverables: [
        lang === "hi" ? "मोबाइल और डेस्कटॉप लेआउट प्रिव्यू" : "Interactive Mobile & Desktop Preview",
        lang === "hi" ? "1-टैप WhatsApp फ्लोट इंटीग्रेशन" : "High-Contrast Conversion CTA Placement",
        lang === "hi" ? "अनलिमिटेड स्टाइल रिवीजन" : "Complete Design Review & Approval"
      ]
    },
    {
      num: "04",
      icon: CheckCircle2,
      title: lang === "hi" ? "4. क्लीन कोडिंग, लोकल SEO व स्पीड टेस्टिंग" : "4. Clean Code Engineering, Local SEO & QA",
      time: "Day 3–4",
      desc: lang === "hi"
        ? "हमारे डेवलपर्स क्लीन, सुरक्षित कोड लिखते हैं और गूगल कोर वेब वाइटल्स स्पीड (<1.2s), मोबाइल रिस्पॉन्सिवनेस और लीड फॉर्म्स टेस्ट करते हैं।"
        : "Developers build lightweight, bloat-free code with sub-1.2s load speeds, structured schema markup, and cross-browser testing.",
      deliverables: [
        lang === "hi" ? "गूगल कोर वेब वाइटल्स स्पीड <1.2s" : "Google Core Web Vitals Optimization",
        lang === "hi" ? "लोकल SEO व गूगल मैप्स सिंक" : "Local Business Schema & Maps Integration",
        lang === "hi" ? "4-फील्ड लीड फॉर्म व WhatsApp ऑटोमेशन" : "Instant Form Lead Delivery Testing"
      ]
    },
    {
      num: "05",
      icon: Rocket,
      title: lang === "hi" ? "5. डोमेन पर लाइव डिप्लॉयमेंट व ओनरशिप" : "5. Live Deployment, Indexing & Full Handover",
      time: "Day 4–5",
      desc: lang === "hi"
        ? "आपकी वेबसाइट आपके डोमेन पर लाइव हो जाती है। गूगल सर्च कंसोल पर सबमिट की जाती है और 100% सोर्स कोड ओनरशिप आपको सौंपी जाती है।"
        : "Your website goes live on your custom domain with SSL encryption, Google Search Console indexing, and 100% full source code ownership.",
      deliverables: [
        lang === "hi" ? "कस्टम डोमेन व फ्री SSL सिक्योरिटी" : "Live Domain Setup with SSL Security",
        lang === "hi" ? "गूगल सर्च में इंडेक्सिंग सबमिशन" : "Google Search Console Indexing Setup",
        lang === "hi" ? "30 दिन का फ्री डेडिकेटेड टेक सपोर्ट" : "30 Days Free Dedicated Technical Support"
      ]
    }
  ]

  return (
    <div className="pt-28 md:pt-36 pb-20">
      {/* Header */}
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <Sparkles size={15} className="text-blue-600" />
          <span>{proc.tag}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          {proc.title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
            {proc.titleHighlight}
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {proc.subtitle}
        </p>
      </section>

      {/* 5-Step Deep Dive Cards */}
      <section className="container-custom max-w-4xl mx-auto mb-20">
        <div className="space-y-8 relative">
          {/* Subtle vertical connecting line */}
          <div className="hidden md:block absolute left-8 top-10 bottom-10 w-0.5 bg-gradient-to-b from-blue-500 via-indigo-500 to-blue-300 -z-0" />

          {detailedSteps.map((step, idx) => {
            const IconComponent = step.icon
            return (
              <div
                key={idx}
                className="relative bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm hover:shadow-xl transition-all duration-300 md:ml-16 group hover:border-blue-400"
              >
                {/* Number Badge positioned left */}
                <div className="md:absolute md:-left-16 md:top-8 mb-4 md:mb-0 w-12 h-12 rounded-2xl bg-blue-600 text-white font-display font-black text-lg flex items-center justify-center shadow-lg shadow-blue-600/30 ring-4 ring-white z-10">
                  {step.num}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200/60">
                    <Clock size={13} />
                    <span>{step.time}</span>
                  </span>
                </div>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                  {step.desc}
                </p>

                {/* Deliverables Box */}
                <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-4 sm:p-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    {lang === "hi" ? "इस चरण में आपको क्या मिलता है:" : "What is delivered in this milestone:"}
                  </h4>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {step.deliverables.map((del, dIdx) => (
                      <div key={dIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 font-medium">
                        <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
                        <span>{del}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Inquiry Form */}
      <LeadForm />
    </div>
  )
}

