'use client';
import { useLanguage } from "@/context/LanguageContext"

export default function TrustStrip() {
  const { t } = useLanguage()
  const trust = t.trustStrip

  return (
    <section className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 py-10 shadow-inner">
      <div className="container-custom">
        <div className="mb-8 rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 text-center backdrop-blur-xs">
          <p className="text-xs sm:text-sm font-semibold text-white">
            {trust.notice}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-white pb-8 border-b border-blue-700/60">
          {trust.pillars.map((pillar, i) => (
            <div key={i} className="text-center">
              <div className="text-xl sm:text-2xl md:text-3xl font-display font-extrabold tracking-tight">
                {pillar.value}
              </div>
              <div className="text-xs md:text-sm text-blue-100 mt-1 font-medium">
                {pillar.label}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-7 text-center">
          <p className="text-xs font-semibold text-blue-200 uppercase tracking-widest mb-4">
            {trust.logosTitle}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {trust.logos.map((c, i) => (
              <div
                key={i}
                className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl px-3 py-2.5 text-center hover:bg-white/15 transition-all"
              >
                <div className="text-xs font-bold text-white truncate">{c.name}</div>
                <div className="text-[10px] text-blue-200 truncate">{c.city} • {c.type}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
