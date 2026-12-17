'use client';
import { useLanguage } from "@/context/LanguageContext"

export default function TrustStrip() {
  const { t } = useLanguage()
  const trust = t.trustStrip

  return (
    <section className="bg-gradient-to-r from-blue-50 via-sky-50 to-indigo-50 border-y border-blue-200/70 py-7">
      <div className="container-custom">
        <div className="corner-card rounded-2xl border border-blue-200/80 bg-white/90 px-5 py-3 text-center shadow-2xs">
          <p className="text-xs sm:text-sm font-semibold text-slate-800">
            {trust.notice}
          </p>
        </div>

        <div className="pt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {trust.logos.map((c, i) => (
            <div
              key={i}
              className="corner-card bg-white/95 border border-blue-200/80 rounded-xl px-3 py-2.5 text-center shadow-2xs hover:border-blue-400 hover:shadow-sm transition-all duration-300"
            >
              <div className="text-xs font-bold text-slate-900 truncate">{c.name}</div>
              <div className="text-[10px] font-medium text-blue-700 truncate">{c.type}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
