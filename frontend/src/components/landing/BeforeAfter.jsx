'use client';
import { XCircle, CheckCircle, ArrowRight } from "lucide-react"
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

        {/* Side by side comparison cards */}
        <div className="grid md:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto">
          {/* Before Card */}
          <div className="bg-white rounded-3xl border border-red-200/90 p-6 sm:p-8 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2.5 pb-5 border-b border-red-100">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <XCircle size={22} />
              </div>
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg">
                {ba.before.badge}
              </h3>
            </div>
            <ul className="mt-6 space-y-4">
              {ba.before.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-slate-600 leading-snug">
                  <XCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* After Card */}
          <div className="bg-gradient-to-b from-white to-emerald-50/30 rounded-3xl border-2 border-emerald-400/80 p-6 sm:p-8 shadow-xl shadow-emerald-500/10 relative">
            <div className="absolute -top-3.5 right-6 bg-emerald-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md uppercase tracking-wider">
              Recommended Architecture
            </div>
            <div className="flex items-center gap-2.5 pb-5 border-b border-emerald-100">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle size={22} />
              </div>
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg">
                {ba.after.badge}
              </h3>
            </div>
            <ul className="mt-6 space-y-4">
              {ba.after.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-slate-800 font-medium leading-snug">
                  <CheckCircle size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Action Link below comparison */}
        <div className="mt-10 text-center">
          <a
            href="#contact"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-800 group transition-colors"
          >
            <span>Upgrade your business website today and capture high-paying leads</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      </div>
    </section>
  )
}
