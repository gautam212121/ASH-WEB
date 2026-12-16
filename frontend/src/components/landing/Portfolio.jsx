'use client';
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"

export default function Portfolio() {
  const { t } = useLanguage()
  const port = t.portfolio
  const siteContent = useSiteContent()
  const items = siteContent.portfolio?.items?.length ? siteContent.portfolio.items : port.items

  return (
    <section id="portfolio" className="section bg-white border-t border-slate-200">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="section-tag">
            {port.tag}
          </span>
          <h2 className="section-title">
            {port.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {port.titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">
            {port.subtitle}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {items.map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:shadow-lg hover:border-blue-300 transition-all duration-300 flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div
                  className={`h-40 rounded-2xl bg-gradient-to-br ${item.gradient || 'from-blue-600 to-cyan-500'} flex flex-col justify-between p-4 mb-5 relative overflow-hidden`}
                >
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.title} className="absolute inset-0 w-full h-full object-cover" />
                  )}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="bg-black/40 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                      {item.category}
                    </span>
                    <span className="bg-black/45 backdrop-blur-md text-white text-[10px] font-medium px-2 py-0.5 rounded-md">
                      {item.city}
                    </span>
                  </div>
                  <div className="relative z-10 text-white font-display font-bold text-lg drop-shadow-xs">
                    {item.client}
                  </div>
                </div>

                <div className="mb-3">
                  <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                    {item.client}
                  </span>
                  <h3 className="text-lg font-display font-bold text-slate-900 leading-snug mt-1">
                    {item.title}
                  </h3>
                </div>

                <div className="mt-3 bg-emerald-50 border border-emerald-200/80 rounded-xl p-3">
                  <div className="text-xs font-bold text-emerald-800">
                    {item.result}
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                    {item.metric}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(item.tags || []).map((tg, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md"
                    >
                      {tg}
                    </span>
                  ))}
                </div>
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
      </div>
    </section>
  )
}
