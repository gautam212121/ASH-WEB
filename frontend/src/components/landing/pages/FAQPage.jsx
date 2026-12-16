'use client';
import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent, useSiteHeaderConfig } from "@/context/SiteContentContext"
import { buildWhatsAppUrl } from "@/lib/data"
import LeadForm from "@/components/landing/LeadForm"

export default function FAQPage() {
  const { lang, t } = useLanguage()
  const siteContent = useSiteContent()
  const siteHeader = useSiteHeaderConfig()
  const faqData = t.faq
  const cms = siteContent?.faq || {}
  const items = (Array.isArray(cms.items) ? cms.items : []).filter(item => item && item.isActive !== false)
  const [openIdx, setOpenIdx] = useState(0)

  const toggle = (idx) => {
    setOpenIdx(openIdx === idx ? null : idx)
  }

  return (
    <div className="pt-32 md:pt-36 pb-20">
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <span>{cms.tag || faqData.tag}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          {cms.title || faqData.title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
            {cms.titleHighlight || faqData.titleHighlight}
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {cms.subtitle || faqData.subtitle}
        </p>
      </section>

      <section className="container-custom max-w-3xl mx-auto mb-20">
        {!siteContent._loaded ? (
          <div className="space-y-4">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-16 rounded-2xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === "hi" ? "अभी कोई FAQ जोड़ा नहीं गया है।" : "No FAQ items added yet."}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {lang === "hi"
                ? "एडमिन पैनल → Website Content → FAQ से जोड़ें।"
                : "Add FAQ items from Admin → Website Content → FAQ."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, idx) => {
              const isOpen = openIdx === idx
              return (
                <div
                  key={item.id || idx}
                  className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen ? "border-blue-500 shadow-md ring-1 ring-blue-500/20" : "border-slate-200 shadow-2xs hover:border-slate-300"
                  }`}
                >
                  <button
                    onClick={() => toggle(idx)}
                    className="w-full py-5 px-6 text-left flex items-center justify-between gap-4 font-display font-bold text-base sm:text-lg text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold flex items-center justify-center shrink-0">
                        Q{idx + 1}
                      </span>
                      <span>{item.q}</span>
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <ChevronDown size={18} />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 text-slate-600 text-sm sm:text-base leading-relaxed border-t border-slate-100/80 pl-16">
                      <p>{item.a}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        <div className="mt-10 bg-gradient-to-r from-blue-50 via-indigo-50 to-cyan-50 border border-blue-200/60 rounded-2xl p-6 sm:p-8 text-center">
          <h3 className="text-lg sm:text-xl font-display font-bold text-slate-900 mb-2">
            {lang === "hi" ? "कोई और सवाल है जो यहाँ नहीं मिला?" : "Have a specific technical or custom question?"}
          </h3>
          <p className="text-slate-600 text-sm max-w-lg mx-auto mb-5">
            {lang === "hi"
              ? "अपनी IT आवश्यकता या टेक्निकल सवाल के लिए WhatsApp पर हमारी टीम से बात करें।"
              : "Chat directly with our technical team on WhatsApp for any IT service or architecture question."}
          </p>
          <a
            href={buildWhatsAppUrl(lang, "[General Question from FAQ page]", siteHeader.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-md transition-all"
          >
            <span>{lang === "hi" ? "WhatsApp पर सीधे पूछें" : "Chat Directly on WhatsApp"}</span>
          </a>
        </div>
      </section>

      <LeadForm />
    </div>
  )
}
