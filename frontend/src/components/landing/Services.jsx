'use client';
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"
import Reveal from "./Reveal"

export default function Services() {
  const { t } = useLanguage()
  const s = t.services
  const siteContent = useSiteContent()
  const cms = siteContent?.services || {}
  const cmsItems = Array.isArray(cms.items) ? cms.items.filter(item => item && item.isActive !== false) : []
  const items = cmsItems.length > 0 ? cmsItems : s.items

  const tag = cms.tag || s.tag
  const title = cms.title || s.title
  const titleHighlight = cms.titleHighlight || s.titleHighlight
  const subtitle = cms.subtitle || s.subtitle

  return (
    <section id="services" className="section bg-white/40 border-t border-slate-200">
      <div className="container-custom">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="section-tag">
              {tag}
            </span>
            <h2 className="section-title">
              {title}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
                {titleHighlight}
              </span>
            </h2>
            <p className="section-subtitle mx-auto">
              {subtitle}
            </p>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map((service, i) => {
              const label = typeof service === 'string' ? service : (service.title || service.name);
              const desc = typeof service === 'object' ? service.desc : '';
              const badge = typeof service === 'object' ? service.badge : '';
              return (
                <div
                  key={service?.id || i}
                  className="corner-card bg-slate-50/70 rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:bg-white hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-300 group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start gap-3">
                      <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1.5" />
                      <span className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 transition-colors leading-snug">
                        {label}
                      </span>
                    </div>
                    {desc && (
                      <p className="mt-2 pl-5 text-xs text-slate-500 leading-relaxed line-clamp-2">
                        {desc}
                      </p>
                    )}
                  </div>
                  {badge && (
                    <div className="mt-3 pl-5">
                      <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                        {badge}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
