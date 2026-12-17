'use client';
import { Search, Pencil, Code2, Bug, Rocket } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import Reveal from "./Reveal"

const STEP_ICONS = [Search, Pencil, Code2, Bug, Rocket]

export default function Process() {
  const { t } = useLanguage()
  const proc = t.process

  return (
    <section id="process" className="section bg-slate-50/70 border-t border-slate-200">
      <div className="container-custom">
        <Reveal>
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
        </Reveal>

        <div className="hidden md:block relative">
          <div className="absolute top-10 left-[10%] right-[10%] h-px bg-slate-200 z-0" />

          <div className="grid grid-cols-5 gap-4 relative z-10">
            {proc.steps.map((step, i) => {
              const StepIcon = STEP_ICONS[i] || Rocket
              return (
                <div key={i} className="group flex flex-col items-center text-center px-2">
                  <div className="btn-corner btn-corner-blue w-20 h-20 rounded-full border-2 border-blue-700 bg-white text-blue-700 group-hover:bg-blue-700 group-hover:text-white group-hover:border-blue-700 group-hover:shadow-lg group-hover:shadow-blue-700/25 group-hover:-translate-y-0.5 flex items-center justify-center transition-all duration-300 mb-5">
                    <StepIcon size={26} strokeWidth={2} />
                  </div>
                  <h3 className="text-base font-display font-bold text-slate-900 leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        <div className="md:hidden relative pl-8">
          <div className="absolute top-0 bottom-0 left-[19px] w-0.5 bg-slate-200" />

          <div className="space-y-8">
            {proc.steps.map((step, i) => {
              const StepIcon = STEP_ICONS[i] || Rocket
              return (
                <div key={i} className="relative flex items-start gap-4">
                  <div className="absolute -left-8 top-0 z-10 w-10 h-10 rounded-full border-2 border-blue-700 bg-white text-blue-700 flex items-center justify-center shadow-sm">
                    <StepIcon size={17} strokeWidth={2} />
                  </div>
                  <div className="corner-card bg-white border border-slate-200 rounded-2xl p-5 flex-1 shadow-2xs hover:border-blue-300 transition-all duration-300">
                    <h3 className="text-base font-display font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
