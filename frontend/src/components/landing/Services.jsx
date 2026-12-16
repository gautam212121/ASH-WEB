'use client';
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"

export default function Services() {
  const { lang, t } = useLanguage()
  const s = t.services
  const siteContent = useSiteContent()
  const cms = siteContent?.services || {}
  const items = (Array.isArray(cms.items) ? cms.items : []).filter(item => item && item.isActive !== false)

  const tag = cms.tag || s.tag
  const title = cms.title || s.title
  const titleHighlight = cms.titleHighlight || s.titleHighlight
  const subtitle = cms.subtitle || s.subtitle

  return (
    <section id="services" className="section bg-slate-50/70 border-t border-slate-200">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="h-16 rounded-2xl border border-slate-200 bg-white animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="max-w-2xl mx-auto rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === "hi"
                ? "अभी कोई IT सर्विस जोड़ी नहीं गई है।"
                : "No IT services added yet."}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {lang === "hi"
                ? "एडमिन पैनल → Website Content → IT Services से सर्विसेज जोड़ें।"
                : "Add IT services from Admin → Website Content → IT Services."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map((service, i) => {
              const label = typeof service === 'string' ? service : (service.title || service.name);
              const desc = typeof service === 'object' ? service.desc : '';
              return (
                <div
                  key={service?.id || i}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all duration-300 group"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                    <span className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 transition-colors leading-snug">
                      {label}
                    </span>
                  </div>
                  {desc && (
                    <p className="mt-2 pl-4.5 text-xs text-slate-500 leading-relaxed line-clamp-2">
                      {desc}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  )
}
