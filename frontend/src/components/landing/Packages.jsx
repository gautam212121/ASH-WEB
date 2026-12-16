'use client';
import { Check, ArrowRight, Star, Clock } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"

export default function Packages() {
  const { t } = useLanguage()
  const p = t.packages

  return (
    <section id="packages" className="section bg-white border-t border-slate-200">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="section-tag">
            {p.tag}
          </span>
          <h2 className="section-title">
            {p.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {p.titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">
            {p.subtitle}
          </p>
        </div>

        {/* 3 Tier Pricing Cards Grid */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-stretch max-w-6xl mx-auto">
          {p.items.map((pkg, i) => (
            <div
              key={i}
              className={`relative bg-white rounded-3xl border p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 ${
                pkg.popular
                  ? "border-blue-600 shadow-2xl shadow-blue-700/15 scale-[1.02] z-10 ring-2 ring-blue-600/20"
                  : "border-slate-200 shadow-xs hover:shadow-xl hover:border-slate-300 hover:-translate-y-1"
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 bg-blue-700 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-md shadow-blue-700/30">
                    <Star size={12} fill="currentColor" />
                    {p.popularBadge || "Most Requested"}
                  </span>
                </div>
              )}

              <div>
                <div className="mb-5">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md">
                    {pkg.tier}
                  </span>
                  <h3 className="text-2xl font-display font-bold text-slate-900 mt-2">
                    {pkg.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed min-h-[36px]">
                    {pkg.suitable}
                  </p>

                  {/* Delivery Model Badge */}
                  <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg w-fit">
                    <Clock size={13} className="text-blue-700" />
                    <span>{pkg.deliveryTime}</span>
                  </div>

                  {/* Price */}
                  <div className="mt-6 flex items-baseline gap-2 pb-5 border-b border-slate-100">
                    <span className="text-4xl font-display font-extrabold text-blue-700 tracking-tight">
                      {pkg.price}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                      {pkg.suffix}
                    </span>
                  </div>
                </div>

                {/* Features comparison list */}
                <ul className="space-y-3.5 mb-8">
                  {pkg.features.map((feat, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-snug">
                      <Check
                        size={17}
                        className={`shrink-0 mt-0.5 ${
                          pkg.popular ? "text-blue-700" : "text-emerald-500"
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Get Started CTA */}
              <a
                href="#contact"
                className={`btn btn-lg w-full group rounded-xl ${
                  pkg.popular
                    ? "bg-blue-700 text-white hover:bg-blue-800 shadow-md shadow-blue-700/25"
                    : "bg-slate-100 text-slate-800 hover:bg-blue-700 hover:text-white"
                }`}
              >
                <span>{p.ctaPrefix ? `${p.ctaPrefix} ${pkg.name}` : pkg.name}</span>
                <ArrowRight
                  size={16}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </a>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-slate-500 mt-10 max-w-2xl mx-auto leading-relaxed">
          {p.disclaimer}
        </p>
      </div>
    </section>
  )
}
