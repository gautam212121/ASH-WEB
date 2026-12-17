'use client';
import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import Reveal from "./Reveal"

export default function FAQ() {
  const { t } = useLanguage()
  const faqData = t.faq
  const [openIndex, setOpenIndex] = useState(0)

  const toggle = (i) => setOpenIndex(openIndex === i ? -1 : i)

  return (
    <section id="faq" className="section bg-white/40 border-t border-slate-200">
      <div className="container-custom">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="section-tag">
            {faqData.tag}
          </span>
          <h2 className="section-title">
            {faqData.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {faqData.titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">
            {faqData.subtitle}
          </p>
        </div>
        </Reveal>

        <div className="max-w-3xl mx-auto space-y-3.5">
          {faqData.items.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <div
                key={i}
                className={`corner-card border rounded-2xl p-5 sm:p-6 transition-all duration-300 ${
                  isOpen
                    ? "border-blue-400 bg-blue-50/25 shadow-md shadow-blue-700/5"
                    : "border-slate-200 bg-white hover:border-blue-300"
                }`}
              >
                <button
                  onClick={() => toggle(i)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-display font-bold text-slate-900 text-base md:text-lg leading-snug">
                    {item.q}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen ? "bg-blue-700 text-white rotate-180" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <ChevronDown size={18} />
                  </div>
                </button>
                {isOpen && (
                  <div className="mt-4 pt-4 border-t border-slate-100 text-slate-600 text-sm leading-relaxed animate-slide-up">
                    {item.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
