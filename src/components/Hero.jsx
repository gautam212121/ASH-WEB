import { ArrowRight, MessageCircle, Star, CheckCircle, Eye } from "lucide-react"
import { useLanguage } from "../LanguageContext"
import { buildWhatsAppUrl } from "../data"

export default function Hero() {
  const { lang, t } = useLanguage()
  const hero = t.hero

  return (
    <section id="home" className="relative pt-32 pb-16 md:pt-40 md:pb-24 overflow-hidden bg-gradient-to-b from-[#F8FAFC] via-white to-white">
      {/* Background Radial Ambiance */}
      <div className="absolute top-10 left-1/4 w-[28rem] h-[28rem] hero-glow-blue pointer-events-none -z-10" />
      <div className="absolute top-20 right-10 w-[32rem] h-[32rem] hero-glow-cyan pointer-events-none -z-10" />

      <div className="container-custom relative">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Authoritative Copy & Focused CTAs */}
          <div className="lg:col-span-7">
            {/* Tag Badge */}
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200/90 rounded-full px-4 py-1.5 text-xs font-bold text-blue-800 shadow-xs mb-5">
              <Star size={13} className="text-amber-500 fill-amber-500 shrink-0" />
              <span>{hero.tag}</span>
            </div>

            {/* Headline with High-Contrast Gradient */}
            <h1 className="text-3xl sm:text-4xl lg:text-[3.25rem] font-display font-extrabold leading-[1.12] text-slate-900 tracking-tight">
              {hero.titleLine1}<br />
              <span className="relative inline-block my-1">
                <span className="absolute -inset-2 bg-sky-400/25 blur-xl rounded-full -z-10" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 drop-shadow-xs">
                  {hero.titleHighlight}
                </span>
              </span><br />
              {hero.titleLine2}
            </h1>

            {/* Core Value Proposition Pill */}
            <div className="mt-4 inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded-xl shadow-xs">
              <CheckCircle size={15} className="text-emerald-600 shrink-0" />
              <span>{hero.valuePill}</span>
            </div>

            {/* Subtitle */}
            <p className="mt-5 text-sm sm:text-base md:text-lg text-slate-600 max-w-xl leading-relaxed">
              {hero.subtitle}
            </p>

            {/* Conversion CTA Duo */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3.5 items-stretch sm:items-center">
              {/* Primary High-Impact CTA */}
              <a
                href="#contact"
                className="btn btn-primary btn-lg rounded-xl shadow-xl shadow-blue-700/25 group"
              >
                <span>{hero.primaryCta}</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </a>

              {/* Instant WhatsApp Line */}
              <a
                href={buildWhatsAppUrl(lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg rounded-xl shadow-lg shadow-emerald-500/20"
              >
                <MessageCircle size={18} />
                <span>{hero.secondaryCta}</span>
              </a>

              {/* View Proof Anchor */}
              <a
                href="#portfolio"
                className="btn btn-secondary btn-lg rounded-xl text-slate-700 hover:text-blue-700"
              >
                <Eye size={16} className="text-blue-600" />
                <span>See Case Studies</span>
              </a>
            </div>

            {/* Supporting Trust Row */}
            <div className="mt-8 pt-6 border-t border-slate-200/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600 font-medium">
              {hero.badges.map((b, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: High-Fidelity 3D Laptop & Smartphone Stage */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="absolute -top-10 -right-10 w-72 h-72 bg-sky-400/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative w-full max-w-lg lg:max-w-none group">
              <img
                src="/hero-devices.png"
                alt="High Converting Web Design Mockup on Laptop and Mobile"
                className="w-full h-auto object-contain select-none drop-shadow-[0_25px_50px_rgba(30,58,138,0.22)] hover:scale-[1.01] transition-transform duration-500"
                loading="eager"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
