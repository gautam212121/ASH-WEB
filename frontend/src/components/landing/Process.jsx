'use client';
import { useLanguage } from "@/context/LanguageContext"

const stepIcons = ["💬", "📋", "🎨", "⚙️", "🚀"]

export default function Process() {
  const { t } = useLanguage()
  const proc = t.process

  return (
    <section id="process" className="section bg-slate-50/70 border-t border-slate-200">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="section-tag">
            {proc.tag}
          </span>
          <h2 className="section-title">
            {proc.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {proc.titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">
            {proc.subtitle}
          </p>
        </div>

        {/* Desktop timeline */}
        <div className="hidden md:block relative">
          {/* Connecting line */}
          <div className="absolute top-[48px] left-[8%] right-[8%] h-0.5 bg-gradient-to-r from-blue-200 via-sky-400 to-emerald-400 -z-0" />

          <div className="grid grid-cols-5 gap-4 relative z-10">
            {proc.steps.map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center px-2">
                {/* Numbered gradient circle */}
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-700 to-indigo-800 flex items-center justify-center shadow-xl shadow-blue-700/20 ring-4 ring-white mb-5 group-hover:scale-105 transition-transform">
                  <div className="flex flex-col items-center">
                    <span className="text-2xl select-none">{stepIcons[i]}</span>
                    <span className="text-[10px] font-bold text-blue-100 tracking-wider uppercase mt-0.5">
                      Stage {i + 1}
                    </span>
                  </div>
                </div>
                <h3 className="text-base font-display font-bold text-slate-900 leading-snug">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile vertical timeline */}
        <div className="md:hidden relative pl-8">
          <div className="absolute top-0 bottom-0 left-[19px] w-0.5 bg-gradient-to-b from-blue-300 via-blue-600 to-emerald-400" />

          <div className="space-y-8">
            {proc.steps.map((step, i) => (
              <div key={i} className="relative flex items-start gap-4">
                <div className="absolute -left-8 top-0 z-10 w-10 h-10 rounded-full bg-gradient-to-br from-blue-700 to-indigo-800 flex items-center justify-center shadow-md shadow-blue-700/25 ring-4 ring-white text-sm">
                  <span>{stepIcons[i]}</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-5 flex-1 shadow-2xs">
                  <div className="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-1">
                    Stage {i + 1}
                  </div>
                  <h3 className="text-base font-display font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
