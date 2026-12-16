'use client';
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"

export default function Packages() {
  const { lang, t } = useLanguage()
  const p = t.packages
  const siteContent = useSiteContent()
  const cms = siteContent?.packages || {}
  const items = (Array.isArray(cms.items) ? cms.items : []).filter(item => item && item.isActive !== false)

  const tag = cms.tag || p.tag
  const title = cms.title || p.title
  const titleHighlight = cms.titleHighlight || p.titleHighlight
  const subtitle = cms.subtitle || p.subtitle
  const disclaimer = cms.disclaimer || p.disclaimer

  return (
    <section id="packages" className="section bg-white border-t border-slate-200">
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
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-80 rounded-3xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="max-w-2xl mx-auto rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === "hi"
                ? "अभी कोई एंगेजमेंट प्लान जोड़ा नहीं गया है।"
                : "No engagement models configured yet."}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {lang === "hi"
                ? "एडमिन पैनल → Website Content → Engagement Plans से प्लान जोड़ें।"
                : "Add engagement models from Admin → Website Content → Engagement Plans."}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-stretch max-w-6xl mx-auto">
            {items.map((pkg, i) => (
              <div
                key={pkg.id || i}
                className={`relative bg-white rounded-3xl border p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 ${
                  pkg.popular
                    ? "border-blue-600 shadow-2xl shadow-blue-700/15 ring-2 ring-blue-600/20"
                    : "border-slate-200 shadow-xs hover:shadow-lg hover:border-slate-300"
                }`}
              >
                {pkg.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center bg-blue-700 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-md shadow-blue-700/30">
                      {p.popularBadge || "Most Requested"}
                    </span>
                  </div>
                )}

                <div>
                  <div className="mb-5">
                    {pkg.tier && (
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md">
                        {pkg.tier}
                      </span>
                    )}
                    <h3 className="text-2xl font-display font-bold text-slate-900 mt-2">
                      {pkg.name || pkg.title}
                    </h3>
                    {pkg.suitable && (
                      <p className="text-xs text-slate-500 mt-2 leading-relaxed min-h-[36px]">
                        {pkg.suitable}
                      </p>
                    )}

                    {pkg.deliveryTime && (
                      <div className="mt-3 inline-flex items-center text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg w-fit">
                        <span>{pkg.deliveryTime}</span>
                      </div>
                    )}

                    {(pkg.price || pkg.suffix) && (
                      <div className="mt-6 flex items-baseline gap-2 pb-5 border-b border-slate-100">
                        <span className="text-3xl font-display font-extrabold text-blue-700 tracking-tight">
                          {pkg.price}
                        </span>
                        <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                          {pkg.suffix}
                        </span>
                      </div>
                    )}
                  </div>

                  {Array.isArray(pkg.features) && pkg.features.length > 0 && (
                    <ul className="space-y-3 mb-8">
                      {pkg.features.map((feat, j) => (
                        <li key={j} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-snug">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${pkg.popular ? "bg-blue-700" : "bg-emerald-500"}`} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <a
                  href="#contact"
                  className={`btn btn-lg w-full group rounded-xl ${
                    pkg.popular
                      ? "bg-blue-700 text-white hover:bg-blue-800 shadow-md shadow-blue-700/25"
                      : "bg-slate-100 text-slate-800 hover:bg-blue-700 hover:text-white"
                  }`}
                >
                  <span>{p.ctaPrefix ? `${p.ctaPrefix} ${pkg.name || pkg.title}` : (pkg.name || pkg.title)}</span>
                  <ArrowRight
                    size={16}
                    className="ml-1.5 group-hover:translate-x-1 transition-transform"
                  />
                </a>
              </div>
            ))}
          </div>
        )}

        {disclaimer && (
          <p className="text-center text-xs text-slate-500 mt-10 max-w-2xl mx-auto leading-relaxed">
            {disclaimer}
          </p>
        )}
      </div>
    </section>
  )
}
