'use client';
import { useState } from "react"
import { ExternalLink, CheckCircle2, TrendingUp, Sparkles, MessageCircle, ArrowRight } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { buildWhatsAppUrl } from "@/lib/data"
import { useSiteContent } from "@/context/SiteContentContext"
import LeadForm from "@/components/landing/LeadForm"

export default function PortfolioPage() {
  const { lang, t } = useLanguage()
  const [selectedFilter, setSelectedFilter] = useState("all")
  const port = t.portfolio
  const siteContent = useSiteContent()
  const items = siteContent.portfolio?.items?.length ? siteContent.portfolio.items : port.items

  const filters = [
    { id: "all", label: lang === "hi" ? "सभी प्रोजेक्ट्स" : "All Projects" },
    { id: "Hospitality & Restaurant", label: lang === "hi" ? "रेस्टोरेंट व कैफे" : "Restaurant & Cafe" },
    { id: "Real Estate & Housing", label: lang === "hi" ? "रियल एस्टेट" : "Real Estate" },
    { id: "Healthcare & Clinic", label: lang === "hi" ? "हेल्थकेयर व क्लिनिक" : "Healthcare & Clinic" },
    { id: "Education & Coaching", label: lang === "hi" ? "एजुकेशन व कोचिंग" : "Education & Coaching" },
    { id: "B2B Manufacturing & Retail", label: lang === "hi" ? "B2B व मैन्युफैक्चरिंग" : "B2B Manufacturing" },
    { id: "Fashion & E-Commerce", label: lang === "hi" ? "ई-कॉमर्स व फैशन" : "E-Commerce" }
  ]

  const filteredItems = selectedFilter === "all"
    ? items
    : items.filter(item => item.category === selectedFilter)

  return (
    <div className="pt-28 md:pt-36 pb-20">
      {/* Hero Header */}
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <Sparkles size={15} className="text-blue-600" />
          <span>{port.tag}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          {port.title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
            {port.titleHighlight}
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {port.subtitle}
        </p>

        {/* Filter Pills */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {filters.map(f => (
            <button
              key={f.id}
              onClick={() => setSelectedFilter(f.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                selectedFilter === f.id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Case Studies Grid */}
      <section className="container-custom mb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map((item, idx) => (
            <div
              key={idx}
              className="group bg-white rounded-2xl border border-slate-200 hover:border-blue-400 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden hover:-translate-y-1"
            >
              {/* Card Banner Preview */}
              <div className={`h-48 bg-gradient-to-br ${item.gradient} p-6 flex flex-col justify-between text-white relative overflow-hidden`}>
                <div className="flex items-center justify-between z-10">
                  <span className="text-4xl filter drop-shadow-sm">{item.emoji}</span>
                  <span className="bg-black/30 backdrop-blur-md text-[11px] font-semibold px-3 py-1 rounded-full uppercase tracking-wider border border-white/20">
                    {item.city}
                  </span>
                </div>
                <div className="z-10">
                  <span className="text-xs uppercase tracking-wider font-semibold opacity-90 block">
                    {item.category}
                  </span>
                  <h3 className="text-xl font-display font-bold leading-snug drop-shadow-sm mt-0.5">
                    {item.client}
                  </h3>
                </div>
                {/* Subtle decorative glow */}
                <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500" />
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 text-base mb-3 leading-snug">
                    {item.title}
                  </h4>

                  {/* Highlight Metrics */}
                  <div className="bg-emerald-50/80 border border-emerald-200/60 rounded-xl p-3 mb-4">
                    <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs uppercase tracking-wide mb-1">
                      <TrendingUp size={14} className="text-emerald-600" />
                      <span>{lang === "hi" ? "प्रमाणित परिणाम" : "Verifiable Impact"}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">{item.result}</p>
                    <p className="text-xs text-emerald-600 font-medium mt-0.5">{item.metric}</p>
                  </div>

                  {/* Feature Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {item.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-md font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card CTA */}
                <a
                  href={buildWhatsAppUrl(lang, `[Case Study Inquiry: ${item.client}]`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 border border-blue-200 hover:border-blue-600 bg-blue-50/60 hover:bg-blue-600 text-blue-700 hover:text-white py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all group/btn"
                >
                  <span>{lang === "hi" ? "ऐसा प्रोजेक्ट बनवाने के लिए पूछें" : "Request Similar Architecture"}</span>
                  <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Inquiry Form */}
      <LeadForm />
    </div>
  )
}
