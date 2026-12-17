'use client';
import { useLanguage } from "@/context/LanguageContext"

export default function Testimonials() {
  const { t } = useLanguage()
  const test = t.testimonials

  return (
    <section id="reviews" className="section bg-slate-50/70 border-t border-slate-200">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="section-tag">
            {test.tag}
          </span>
          <h2 className="section-title">
            {test.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {test.titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">
            {test.subtitle}
          </p>

          <div className="mt-5 inline-flex items-center bg-white border border-slate-200 rounded-full px-4 py-1.5 shadow-2xs">
            <span className="text-xs font-bold text-slate-800">
              {test.ratingText}
            </span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {test.items.map((item, i) => (
            <div
              key={i}
              className="corner-card bg-white rounded-3xl border border-slate-200/90 p-6 flex flex-col justify-between shadow-2xs hover:shadow-lg hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-300"
            >
              <div>
                <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full mb-3">
                  {item.verified}
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed flex-1">
                  {item.quote}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <div className="font-display font-bold text-slate-900 text-sm">
                  {item.author}
                </div>
                <div className="text-[11px] text-slate-500 font-medium">
                  {item.designation}
                </div>
                <div className="text-[10px] text-blue-700 font-semibold mt-0.5">
                  {item.city}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
