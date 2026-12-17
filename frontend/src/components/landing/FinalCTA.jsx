'use client';
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteHeaderConfig } from "@/context/SiteContentContext"
import { buildWhatsAppUrl } from "@/lib/data"
import Reveal from "./Reveal"

export default function FinalCTA() {
  const { lang, t } = useLanguage()
  const siteHeader = useSiteHeaderConfig()
  const cta = t.finalCta

  return (
    <section className="py-12 bg-slate-900 border-t border-slate-200/70 relative overflow-hidden text-white">
      <img
        src="/images/bg-tech.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-900/50 via-slate-900/45 to-slate-900/55" />

      <Reveal>
        <div className="container-custom relative z-10 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold leading-tight max-w-3xl mx-auto text-white drop-shadow-xs">
          {cta.title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-cyan-200 to-blue-200">
            {cta.titleHighlight}
          </span>
        </h2>
        <p className="mt-5 text-slate-100 text-base md:text-lg max-w-xl mx-auto leading-relaxed">
          {cta.subtitle}
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="#contact"
            className="btn btn-primary btn-lg shadow-lg transition-all group rounded-xl"
          >
            <span>{cta.primary}</span>
            <ArrowRight size={18} className="ml-1.5 group-hover:translate-x-1 transition-transform" />
          </a>
          <a
            href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-lg rounded-xl"
          >
            <span>{cta.secondary}</span>
          </a>
        </div>
      </div>
      </Reveal>
    </section>
  )
}
