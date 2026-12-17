'use client';
import { useLanguage } from "@/context/LanguageContext"

export default function Solution() {
  const { t } = useLanguage()
  const sol = t.solution

  return (
    <section className="section bg-white/40">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="section-tag">
            {sol.tag}
          </span>
          <h2 className="section-title">
            {sol.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {sol.titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">
            {sol.subtitle}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sol.items.map((item, i) => (
            <div
              key={i}
              className="corner-card bg-white rounded-3xl border border-slate-200/80 p-7 shadow-xs hover:shadow-lg hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-300"
            >
              <div className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-3">
                0{i + 1}
              </div>
              <h3 className="font-display font-bold text-slate-900 text-lg mb-2 leading-snug">
                {item.title}
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
