'use client';
import { useState } from "react"
import { TrendingUp, Sparkles, ArrowRight } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { buildWhatsAppUrl } from "@/lib/data"
import { resolveMediaUrl } from "@/lib/api"
import { useSiteContent } from "@/context/SiteContentContext"
import LeadForm from "@/components/landing/LeadForm"

export default function PortfolioPage() {
  const { lang, t } = useLanguage()
  const [selectedFilter, setSelectedFilter] = useState("all")
  const port = t.portfolio
  const siteContent = useSiteContent()
  const items = Array.isArray(siteContent.portfolio?.items)
    ? siteContent.portfolio.items.filter(item => item && item.isActive !== false)
    : []

  const categories = Array.from(new Set(items.map(item => item.category).filter(Boolean)))
  const filters = [
    { id: "all", label: lang === "hi" ? "सभी IT सॉल्यूशंस" : "All IT Solutions" },
    ...categories.map(cat => ({ id: cat, label: cat }))
  ]

  const filteredItems = selectedFilter === "all"
    ? items
    : items.filter(item => item.category === selectedFilter)

  return (
    <div className="pt-28 md:pt-36 pb-20">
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

      <section className="container-custom mb-20">
        {!siteContent?.isContentLoaded ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[0, 1, 2].map(idx => (
              <div key={idx} className="h-80 rounded-2xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="max-w-xl mx-auto rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === 'hi' ? 'अभी कोई पोर्टफोलियो प्रोजेक्ट उपलब्ध नहीं है।' : 'No portfolio projects published yet.'}
            </p>
          </div>
        ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map((item, idx) => (
            <div
              key={idx}
              className="group bg-white rounded-2xl border border-slate-200 hover:border-blue-400 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden hover:-translate-y-1"
            >
              <div className={`h-48 bg-gradient-to-br ${item.gradient || 'from-blue-600 to-cyan-500'} p-6 flex flex-col justify-between text-white relative overflow-hidden`}>
                {item.imageUrl ? (
                  <>
                    <img src={resolveMediaUrl(item.imageUrl)} alt={item.title || item.client} className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-slate-950/40" />
                  </>
                ) : null}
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
                <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500" />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 text-base mb-3 leading-snug">
                    {item.title}
                  </h4>

                  <div className="bg-emerald-50/80 border border-emerald-200/60 rounded-xl p-3 mb-4">
                    <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs uppercase tracking-wide mb-1">
                      <TrendingUp size={14} className="text-emerald-600" />
                      <span>{lang === "hi" ? "सिस्टम हाइलाइट" : "Architecture Highlight"}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">{item.result}</p>
                    <p className="text-xs text-emerald-700 font-medium mt-0.5">{item.metric}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {(item.tags || []).map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-md font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <a
                  href={buildWhatsAppUrl(lang, `[IT Solution Inquiry: ${item.client}]`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 border border-blue-200 hover:border-blue-600 bg-blue-50/60 hover:bg-blue-600 text-blue-700 hover:text-white py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all group/btn"
                >
                  <span>{port.ctaLabel}</span>
                  <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                </a>
              </div>
            </div>
          ))}
        </div>
        )}
      </section>

      <LeadForm />
    </div>
  )
}
