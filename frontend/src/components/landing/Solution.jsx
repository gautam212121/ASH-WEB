'use client';
import { Palette, Smartphone, MessageCircle, FileText, Search, Zap } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"

const iconMap = { Palette, Smartphone, MessageCircle, FileText, Search, Zap }

export default function Solution() {
  const { t } = useLanguage()
  const sol = t.solution

  return (
    <section className="section bg-white">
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
          {sol.items.map((item, i) => {
            const Icon = iconMap[item.icon] || Zap
            return (
              <div
                key={i}
                className="bg-white rounded-3xl border border-slate-200/80 p-7 shadow-xs hover:shadow-xl hover:border-blue-300 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-700 text-white flex items-center justify-center mb-5 shadow-lg shadow-blue-700/25 group-hover:scale-110 transition-transform">
                  <Icon size={24} />
                </div>
                <h3 className="font-display font-bold text-slate-900 text-lg mb-2 leading-snug">
                  {item.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
