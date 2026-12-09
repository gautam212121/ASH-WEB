'use client';
import { Star, CheckCircle, Quote } from "lucide-react"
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

          {/* Google Reviews Badge */}
          <div className="mt-5 inline-flex items-center gap-2 bg-white border border-slate-200 rounded-full px-4 py-1.5 shadow-2xs">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={15} fill="currentColor" />
              ))}
            </div>
            <span className="text-xs font-bold text-slate-800">
              {test.ratingText}
            </span>
          </div>
        </div>

        {/* Testimonials Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {test.items.map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 flex flex-col justify-between shadow-2xs hover:shadow-xl hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 relative group"
            >
              <Quote size={28} className="text-blue-200 mb-3" />
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic flex-1">
                &ldquo;{item.quote}&rdquo;
              </p>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex text-amber-400">
                    {[...Array(item.rating)].map((_, idx) => (
                      <Star key={idx} size={13} fill="currentColor" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <CheckCircle size={10} />
                    {item.verified}
                  </span>
                </div>
                <div className="font-display font-bold text-slate-900 text-sm">
                  {item.author}
                </div>
                <div className="text-[11px] text-slate-500 font-medium">
                  {item.designation}
                </div>
                <div className="text-[10px] text-blue-700 font-semibold mt-0.5">
                  📍 {item.city}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
