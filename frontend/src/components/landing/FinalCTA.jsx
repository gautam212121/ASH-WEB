'use client';
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent, useSiteHeaderConfig } from "@/context/SiteContentContext"
import { buildWhatsAppUrl } from "@/lib/data"

export default function FinalCTA() {
  const { lang, t } = useLanguage()
  const siteContent = useSiteContent()
  const siteHeader = useSiteHeaderConfig()
  const ctaCms = siteContent?.cta || {}
  const fallback = t.finalCta

  const title = ctaCms.title || fallback.title
  const titleHighlight = ctaCms.titleHighlight || fallback.titleHighlight
  const subtitle = ctaCms.subtitle || fallback.subtitle
  const primary = ctaCms.primary || fallback.primary
  const secondary = ctaCms.secondary || fallback.secondary

  return (
    <section className="py-20 md:py-28 bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 relative overflow-hidden text-white">
      <div className="absolute top-0 left-10 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-[30rem] h-[30rem] bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="container-custom relative text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold leading-tight max-w-3xl mx-auto">
          {title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400">
            {titleHighlight}
          </span>
        </h2>
        <p className="mt-5 text-blue-200/90 text-base md:text-lg max-w-xl mx-auto leading-relaxed">
          {subtitle}
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="#contact"
            className="btn btn-lg bg-white text-blue-800 hover:bg-blue-50 shadow-xl transition-all group rounded-xl"
          >
            <span>{primary}</span>
            <ArrowRight size={18} className="ml-1.5 group-hover:translate-x-1 transition-transform" />
          </a>
          <a
            href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-lg rounded-xl"
          >
            <span>{secondary}</span>
          </a>
        </div>
      </div>
    </section>
  )
}
