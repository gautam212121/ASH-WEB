'use client';
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"

export default function Testimonials() {
  const { lang, t } = useLanguage()
  const test = t.testimonials
  const siteContent = useSiteContent()
  const cms = siteContent?.testimonials || {}
  const items = (Array.isArray(cms.items) ? cms.items : []).filter(item => item && item.isActive !== false)

  const tag = cms.tag || test.tag
  const title = cms.title || test.title
  const titleHighlight = cms.titleHighlight || test.titleHighlight
  const subtitle = cms.subtitle || test.subtitle
  const ratingText = cms.ratingText || test.ratingText

  return (
    <section id="reviews" className="section bg-slate-50/70 border-t border-slate-200">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="section-tag">{tag}</span>
          <h2 className="section-title">
            {title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">{subtitle}</p>

          {ratingText && (
            <div className="mt-5 inline-flex items-center bg-white border border-slate-200 rounded-full px-4 py-1.5 shadow-2xs">
              <span className="text-xs font-bold text-slate-800">{ratingText}</span>
            </div>
          )}
        </div>

        {!siteContent._loaded ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="h-48 rounded-3xl border border-slate-200 bg-white animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="max-w-2xl mx-auto rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === "hi"
                ? "अभी कोई इंजीनियरिंग मानक / रिव्यू कार्ड नहीं जोड़ा गया है।"
                : "No delivery standards or reviews added yet."}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {lang === "hi"
                ? "एडमिन पैनल → Website Content → Standards / Reviews से जोड़ें।"
                : "Add items from Admin → Website Content → Standards / Reviews."}
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item, i) => (
              <div
                key={item.id || i}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 flex flex-col justify-between shadow-2xs hover:shadow-lg hover:border-blue-200 transition-all duration-300"
              >
                <div>
                  {item.verified && (
                    <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full mb-3">
                      {item.verified}
                    </span>
                  )}
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed flex-1">
                    {item.quote || item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <div className="font-display font-bold text-slate-900 text-sm">
                    {item.author || item.title}
                  </div>
                  {item.designation && (
                    <div className="text-[11px] text-slate-500 font-medium">{item.designation}</div>
                  )}
                  {item.city && (
                    <div className="text-[10px] text-blue-700 font-semibold mt-0.5">{item.city}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
