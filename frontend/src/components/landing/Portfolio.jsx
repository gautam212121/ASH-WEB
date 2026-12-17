'use client';
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"
import { resolveMediaUrl } from "@/lib/api"
import Reveal from "./Reveal"

export default function Portfolio() {
  const { lang, t } = useLanguage()
  const port = t.portfolio
  const siteContent = useSiteContent()
  const cms = siteContent?.portfolio || {}
  const items = (Array.isArray(cms.items) ? cms.items : []).filter(item => item && item.isActive !== false)

  const tag = cms.tag || port.tag
  const title = cms.title || port.title
  const titleHighlight = cms.titleHighlight || port.titleHighlight
  const subtitle = cms.subtitle || port.subtitle

  return (
    <section id="portfolio" className="section bg-white/40 border-t border-slate-200">
      <div className="container-custom">
        <Reveal>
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
        </Reveal>

        {!siteContent._loaded ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-72 rounded-3xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="max-w-2xl mx-auto rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === "hi"
                ? "अभी कोई IT प्रोजेक्ट कार्ड प्रकाशित नहीं किया गया है।"
                : "No IT project cards published yet."}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {lang === "hi"
                ? "एडमिन पैनल → Website Content → Portfolio Cards से रियल प्रोजेक्ट जोड़ें।"
                : "Add real project cards from Admin → Website Content → Portfolio Cards."}
            </p>
          </div>
        ) : (
          <Reveal delay={80}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {items.map((item, i) => (
                <div
                  key={item.id || i}
                  className="corner-card bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:shadow-xl hover:border-blue-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div
                      className={`h-44 rounded-2xl bg-gradient-to-br ${item.gradient || 'from-blue-600 to-cyan-500'} flex flex-col justify-between p-4 mb-5 relative overflow-hidden`}
                    >
                      {item.imageUrl && (
                        <>
                          <img src={resolveMediaUrl(item.imageUrl)} alt={item.title || item.client} className="absolute inset-0 w-full h-full object-cover object-top" />
                          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-transparent to-transparent pointer-events-none" />
                        </>
                      )}
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        {item.category && (
                          <span className="bg-black/45 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                            {item.category}
                          </span>
                        )}
                        {item.city && (
                          <span className="bg-black/45 backdrop-blur-md text-white text-[10px] font-medium px-2 py-0.5 rounded-md">
                            {item.city}
                          </span>
                        )}
                      </div>
                      {!item.imageUrl && (
                        <div className="relative z-10 text-white font-display font-bold text-lg drop-shadow-xs">
                          {item.client}
                        </div>
                      )}
                    </div>

                    <div className="mb-3">
                      {item.client && (
                        <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                          {item.client}
                        </span>
                      )}
                      <h3 className="text-lg font-display font-bold text-slate-900 leading-snug mt-1">
                        {item.title}
                      </h3>
                    </div>

                    {(item.result || item.metric) && (
                      <div className="mt-3 bg-emerald-50 border border-emerald-200/80 rounded-xl p-3">
                        {item.result && (
                          <div className="text-xs font-bold text-emerald-800">{item.result}</div>
                        )}
                        {item.metric && (
                          <div className="text-[11px] font-semibold text-emerald-700 mt-0.5">{item.metric}</div>
                        )}
                      </div>
                    )}

                    {Array.isArray(item.tags) && item.tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.tags.map((tg, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md"
                          >
                            {tg}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <a
                      href="#contact"
                      className="w-full inline-flex items-center justify-between text-xs sm:text-sm font-bold text-blue-700 hover:text-blue-800 transition-colors"
                    >
                      <span>{port.ctaLabel}</span>
                      <span aria-hidden="true">→</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
