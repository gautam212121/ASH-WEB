'use client';
import { ExternalLink, TrendingUp, CheckCircle2 } from "lucide-react"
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

        {/* Portfolio Cards Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {items.map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:shadow-xl hover:border-blue-300 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group overflow-hidden"
            >
              <div>
                {/* Visual Preview Stage */}
                <div
                  className={`h-44 rounded-2xl bg-gradient-to-br ${item.gradient || 'from-blue-600 to-cyan-500'} flex items-center justify-center mb-5 group-hover:scale-[1.02] transition-transform duration-500 relative shadow-inner`}
                >
                  {item.imageUrl ? <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" /> : <span className="text-6xl drop-shadow-lg select-none">{item.emoji}</span>}
                  <div className="absolute top-3 left-3 bg-black/40 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                    {item.category}
                  </div>
                  <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-md text-white text-[10px] font-medium px-2 py-0.5 rounded-md">
                    📍 {item.city}
                  </div>
                </div>

                {/* Client Name & Project Title */}
                <div className="mb-3">
                  <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                    {item.client}
                  </span>
                  <h3 className="text-lg font-display font-bold text-slate-900 leading-snug mt-1">
                    {item.title}
                  </h3>
                </div>

                {/* Highlighted Result Achieved (Crucial for high conversion) */}
                <div className="mt-3 bg-emerald-50 border border-emerald-200/80 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <TrendingUp size={15} className="text-emerald-600 shrink-0" />
                    <span>{item.result}</span>
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-700 mt-0.5 pl-5">
                    Impact: {item.metric}
                  </div>
                </div>

                {/* Feature Tags */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {item.tags.map((tg, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md"
                    >
                      <CheckCircle2 size={11} className="text-blue-600" />
                      {tg}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Link */}
              <div className="mt-6 pt-4 border-t border-slate-100">
                <a
                  href="#contact"
                  className="w-full inline-flex items-center justify-between text-xs sm:text-sm font-bold text-blue-700 hover:text-blue-800 group/link transition-colors"
                >
                  <span>Build Similar Website For Your Business</span>
                  <ExternalLink
                    size={14}
                    className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform"
                  />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
