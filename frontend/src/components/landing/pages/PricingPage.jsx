'use client';
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"
import LeadForm from "@/components/landing/LeadForm"

export default function PricingPage() {
  const { lang, t } = useLanguage()
  const pack = t.packages
  const siteContent = useSiteContent()
  const cms = siteContent?.packages || {}
  const items = (Array.isArray(cms.items) ? cms.items : []).filter(item => item && item.isActive !== false)

  return (
    <div className="pt-32 md:pt-36 pb-20">
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <span>{cms.tag || pack.tag}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          {cms.title || pack.title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
            {cms.titleHighlight || pack.titleHighlight}
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {cms.subtitle || pack.subtitle}
        </p>
      </section>

      <section className="container-custom mb-20">
        {!siteContent._loaded ? (
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-80 rounded-3xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="max-w-2xl mx-auto rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === "hi" ? "अभी कोई एंगेजमेंट प्लान जोड़ा नहीं गया है।" : "No engagement models configured yet."}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {lang === "hi"
                ? "एडमिन पैनल → Website Content → Engagement Plans से जोड़ें।"
                : "Add plans from Admin → Website Content → Engagement Plans."}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8 items-stretch">
            {items.map((item, idx) => (
              <div
                key={item.id || idx}
                className={`relative rounded-3xl p-7 flex flex-col justify-between transition-all duration-300 ${
                  item.popular
                    ? "bg-slate-900 text-white shadow-2xl shadow-blue-900/30 ring-2 ring-blue-500"
                    : "bg-white text-slate-900 border border-slate-200 shadow-sm hover:shadow-lg"
                }`}
              >
                {item.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold uppercase tracking-wider px-4 py-1 rounded-full shadow-md">
                    {pack.popularBadge || "Most Requested"}
                  </div>
                )}

                <div>
                  {item.tier && (
                    <span className={`text-xs font-semibold uppercase tracking-wider block ${item.popular ? "text-blue-400" : "text-blue-600"}`}>
                      {item.tier}
                    </span>
                  )}
                  <h3 className="text-2xl font-display font-bold mt-1">{item.name || item.title}</h3>

                  {(item.price || item.suffix) && (
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-display font-black tracking-tight">
                        {item.price}
                      </span>
                      <span className={`text-xs font-medium ${item.popular ? "text-slate-400" : "text-slate-500"}`}>
                        {item.suffix}
                      </span>
                    </div>
                  )}

                  {item.deliveryTime && (
                    <div className={`mt-3 inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-lg ${
                      item.popular ? "bg-slate-800 text-blue-300" : "bg-blue-50 text-blue-700"
                    }`}>
                      <span>{item.deliveryTime}</span>
                    </div>
                  )}

                  {item.suitable && (
                    <p className={`mt-4 text-xs sm:text-sm leading-relaxed ${item.popular ? "text-slate-300" : "text-slate-600"}`}>
                      {item.suitable}
                    </p>
                  )}

                  {Array.isArray(item.features) && item.features.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-slate-200/20 space-y-3">
                      {item.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${item.popular ? "bg-blue-400" : "bg-blue-600"}`} />
                          <span className={item.popular ? "text-slate-200" : "text-slate-700"}>
                            {feat}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200/20">
                  <a
                    href="#contact"
                    className={`w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                      item.popular
                        ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30"
                        : "bg-slate-900 hover:bg-slate-800 text-white"
                    }`}
                  >
                    <span>{pack.ctaPrefix ? `${pack.ctaPrefix} ${item.name || item.title}` : (item.name || item.title)}</span>
                    <ArrowRight size={15} />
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
