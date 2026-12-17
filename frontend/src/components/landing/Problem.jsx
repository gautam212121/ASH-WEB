'use client';
import { useLanguage } from "@/context/LanguageContext"

export default function Problem() {
  const { t } = useLanguage()
  const p = t.problem

  return (
    <section className="section bg-slate-50/70 border-y border-slate-200">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-block text-xs font-bold text-red-600 bg-red-50 border border-red-200/80 px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-4">
            {p.tag}
          </span>
          <h2 className="section-title">
            {p.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-500">
              {p.titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">
            {p.subtitle}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {p.items.map((item, i) => (
            <div
              key={i}
              className="corner-card corner-card-red bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-xs hover:shadow-lg hover:border-red-300 hover:-translate-y-0.5 transition-all duration-300"
            >
              <div className="text-xs font-bold text-red-600 uppercase tracking-wider mb-3">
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
