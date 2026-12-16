'use client';
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"

export default function Process() {
  const { lang, t } = useLanguage()
  const proc = t.process
  const siteContent = useSiteContent()
  const cms = siteContent?.process || {}
  const steps = (Array.isArray(cms.items) ? cms.items : []).filter(item => item && item.isActive !== false)

  const tag = cms.tag || proc.tag
  const title = cms.title || proc.title
  const titleHighlight = cms.titleHighlight || proc.titleHighlight
  const subtitle = cms.subtitle || proc.subtitle

  return (
    <section id="process" className="section bg-slate-50/70 border-t border-slate-200">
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
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map(n => (
              <div key={n} className="h-36 rounded-2xl border border-slate-200 bg-white animate-pulse" />
            ))}
          </div>
        ) : steps.length === 0 ? (
          <div className="max-w-2xl mx-auto rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === "hi"
                ? "अभी कोई प्रोसेस स्टेप जोड़ा नहीं गया है।"
                : "No delivery workflow steps added yet."}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {lang === "hi"
                ? "एडमिन पैनल → Website Content → Process Steps से स्टेप्स जोड़ें।"
                : "Add steps from Admin → Website Content → Process Steps."}
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {steps.map((step, i) => (
              <div
                key={step.id || i}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs flex flex-col items-start"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-700 text-white font-display font-extrabold text-sm flex items-center justify-center mb-4">
                  0{i + 1}
                </div>
                <h3 className="text-base font-display font-bold text-slate-900 leading-snug">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
