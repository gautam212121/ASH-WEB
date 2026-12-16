'use client';
import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"

export default function FAQ() {
  const { lang, t } = useLanguage()
  const faqData = t.faq
  const siteContent = useSiteContent()
  const cms = siteContent?.faq || {}
  const items = (Array.isArray(cms.items) ? cms.items : []).filter(item => item && item.isActive !== false)
  const [openIndex, setOpenIndex] = useState(0)

  const tag = cms.tag || faqData.tag
  const title = cms.title || faqData.title
  const titleHighlight = cms.titleHighlight || faqData.titleHighlight
  const subtitle = cms.subtitle || faqData.subtitle

  const toggle = (i) => setOpenIndex(openIndex === i ? -1 : i)

  return (
    <section id="faq" className="section bg-white border-t border-slate-200">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="section-tag">{tag}</span>
          <h2 className="section-title">
            {title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">{subtitle}</p>
        </div>

        {!siteContent._loaded ? (
          <div className="max-w-3xl mx-auto space-y-3">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-16 rounded-2xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="max-w-2xl mx-auto rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === "hi"
                ? "अभी कोई FAQ जोड़ा नहीं गया है।"
                : "No FAQ items added yet."}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {lang === "hi"
                ? "एडमिन पैनल → Website Content → FAQ से प्रश्न-उत्तर जोड़ें।"
                : "Add Q&A items from Admin → Website Content → FAQ."}
            </p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-3.5">
            {items.map((item, i) => {
              const isOpen = openIndex === i
              return (
                <div
                  key={item.id || i}
                  className={`border rounded-2xl p-5 sm:p-6 transition-all duration-300 ${
                    isOpen
                      ? "border-blue-400 bg-blue-50/25 shadow-md shadow-blue-700/5"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <button
                    onClick={() => toggle(i)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display font-bold text-slate-900 text-base md:text-lg leading-snug">
                      {item.q}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen ? "bg-blue-700 text-white rotate-180" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <ChevronDown size={18} />
                    </div>
                  </button>
                  {isOpen && (
                    <div className="mt-4 pt-4 border-t border-slate-100 text-slate-600 text-sm leading-relaxed animate-slide-up">
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
