'use client';
import { useLanguage } from "@/context/LanguageContext"

export default function BeforeAfter() {
  const { t } = useLanguage()
  const ba = t.beforeAfter

  return (
    <section className="section bg-slate-50/70 border-t border-slate-200">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="section-tag">
            {ba.tag}
          </span>
          <h2 className="section-title">
            {ba.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {ba.titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">
            {ba.subtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto">
          <div className="corner-card corner-card-red bg-white rounded-3xl border border-red-200/90 p-6 sm:p-8 shadow-xs hover:shadow-md transition-all duration-300">
            <div className="pb-5 border-b border-red-100">
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg">
                {ba.before.badge}
              </h3>
            </div>
            <ul className="mt-6 space-y-4">
              {ba.before.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-slate-600 leading-snug">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 mt-1.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="corner-card corner-card-emerald bg-gradient-to-b from-white to-emerald-50/30 rounded-3xl border-2 border-emerald-400/80 p-6 sm:p-8 shadow-lg shadow-emerald-500/10 hover:shadow-xl transition-all duration-300 relative">
            <div className="absolute -top-3.5 right-6 bg-emerald-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md uppercase tracking-wider">
              {ba.recommendedBadge}
            </div>
            <div className="pb-5 border-b border-emerald-100">
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg">
                {ba.after.badge}
              </h3>
            </div>
            <ul className="mt-6 space-y-4">
              {ba.after.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-slate-800 font-medium leading-snug">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 text-center">
          <a
            href="#contact"
            className="btn-corner inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-blue-700 hover:text-blue-800 border border-blue-200/80 bg-white shadow-2xs transition-all"
          >
            <span>{ba.ctaText}</span>
          </a>
        </div>
      </div>
    </section>
  )
}
