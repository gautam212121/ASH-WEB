'use client';
import { useLanguage } from "@/context/LanguageContext"

export default function TrustStrip() {
  const { t } = useLanguage()
  const trust = t.trustStrip

  return (
    <section className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 py-7 shadow-inner">
      <div className="container-custom">
        <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-center backdrop-blur-xs">
          <p className="text-xs sm:text-sm font-semibold text-white">
            {trust.notice}
          </p>
        </div>

        <div className="pt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {trust.logos.map((c, i) => (
            <div
              key={i}
              className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl px-3 py-2 text-center hover:bg-white/15 transition-all"
            >
              <div className="text-xs font-bold text-white truncate">{c.name}</div>
              <div className="text-[10px] text-blue-200 truncate">{c.type}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
