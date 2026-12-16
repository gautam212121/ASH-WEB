'use client';
import { useLanguage } from "@/context/LanguageContext"

export default function Services() {
  const { t } = useLanguage()
  const s = t.services

  return (
    <section id="services" className="section bg-slate-50/70 border-t border-slate-200">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="section-tag">
            {s.tag}
          </span>
          <h2 className="section-title">
            {s.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {s.titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">
            {s.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {s.items.map((service, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-3 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all duration-300 group cursor-default"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
              <span className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 transition-colors leading-snug">
                {service}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
