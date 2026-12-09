'use client';
import { Search, ShieldAlert, Clock, MessageSquare, TrendingDown, Frown } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"

const iconMap = { Search, ShieldAlert, Clock, MessageSquare, TrendingDown, Frown }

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
          {p.items.map((item, i) => {
            const Icon = iconMap[item.icon] || ShieldAlert
            return (
              <div
                key={i}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-xs hover:shadow-xl hover:border-red-200 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Icon size={22} />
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
