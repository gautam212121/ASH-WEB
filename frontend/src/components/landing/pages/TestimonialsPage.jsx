'use client';
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"
import LeadForm from "@/components/landing/LeadForm"

export default function TestimonialsPage() {
  const { lang, t } = useLanguage()
  const test = t.testimonials
  const siteContent = useSiteContent()
  const cms = siteContent?.testimonials || {}
  const items = (Array.isArray(cms.items) ? cms.items : []).filter(item => item && item.isActive !== false)

  return (
    <div className="pt-32 md:pt-36 pb-20">
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <span>{cms.tag || test.tag}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          {cms.title || test.title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
            {cms.titleHighlight || test.titleHighlight}
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {cms.subtitle || test.subtitle}
        </p>

        {(cms.ratingText || test.ratingText) && (
          <div className="mt-8 inline-flex items-center bg-slate-50 border border-slate-200 px-6 py-3 rounded-2xl shadow-sm">
            <span className="text-sm font-bold text-slate-800">
              {cms.ratingText || test.ratingText}
            </span>
          </div>
        )}
      </section>

      <section className="container-custom mb-20">
        {!siteContent._loaded ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-48 rounded-2xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="max-w-2xl mx-auto rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === "hi" ? "अभी कोई मानक / रिव्यू कार्ड नहीं जोड़ा गया है।" : "No standards or reviews added yet."}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {lang === "hi"
                ? "एडमिन पैनल → Website Content → Standards / Reviews से जोड़ें।"
                : "Add items from Admin → Website Content → Standards / Reviews."}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="bg-white rounded-2xl border border-slate-200/90 p-7 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between hover:border-blue-400"
              >
                <div>
                  {item.verified && (
                    <span className="inline-block bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-md border border-emerald-200/60 mb-4">
                      {item.verified}
                    </span>
                  )}

                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-6">
                    {item.quote || item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <h4 className="font-display font-bold text-slate-900 text-sm">
                    {item.author || item.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.designation} {item.city ? `• ${item.city}` : ''}
                  </p>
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
