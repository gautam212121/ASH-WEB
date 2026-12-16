'use client';
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"
import LeadForm from "@/components/landing/LeadForm"

export default function ProcessPage() {
  const { lang, t } = useLanguage()
  const proc = t.process
  const siteContent = useSiteContent()
  const cms = siteContent?.process || {}
  const items = (Array.isArray(cms.items) ? cms.items : []).filter(item => item && item.isActive !== false)

  return (
    <div className="pt-32 md:pt-36 pb-20">
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <span>{cms.tag || proc.tag}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          {cms.title || proc.title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
            {cms.titleHighlight || proc.titleHighlight}
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {cms.subtitle || proc.subtitle}
        </p>
      </section>

      <section className="container-custom max-w-4xl mx-auto mb-20">
        {!siteContent._loaded ? (
          <div className="space-y-4">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-32 rounded-3xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === "hi" ? "अभी कोई प्रोसेस स्टेप जोड़ा नहीं गया है।" : "No workflow steps added yet."}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              {lang === "hi"
                ? "एडमिन पैनल → Website Content → Process Steps से जोड़ें।"
                : "Add steps from Admin → Website Content → Process Steps."}
            </p>
          </div>
        ) : (
          <div className="space-y-8 relative">
            <div className="hidden md:block absolute left-8 top-10 bottom-10 w-0.5 bg-gradient-to-b from-blue-500 via-indigo-500 to-blue-300 -z-0" />

            {items.map((step, idx) => (
              <div
                key={step.id || idx}
                className="relative bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm hover:shadow-lg transition-all duration-300 md:ml-16 hover:border-blue-400"
              >
                <div className="md:absolute md:-left-16 md:top-8 mb-4 md:mb-0 w-12 h-12 rounded-2xl bg-blue-600 text-white font-display font-black text-lg flex items-center justify-center shadow-lg shadow-blue-600/30 ring-4 ring-white z-10">
                  0{idx + 1}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
                    {step.title}
                  </h3>
                  {step.time && (
                    <span className="inline-flex items-center text-xs font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200/60">
                      {step.time}
                    </span>
                  )}
                </div>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  {step.desc}
                </p>

                {Array.isArray(step.deliverables) && step.deliverables.length > 0 && (
                  <div className="mt-5 bg-slate-50 border border-slate-200/70 rounded-2xl p-4 sm:p-5">
                    <div className="grid sm:grid-cols-3 gap-3">
                      {step.deliverables.map((del, dIdx) => (
                        <div key={dIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                          <span>{del}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <LeadForm />
    </div>
  )
}
