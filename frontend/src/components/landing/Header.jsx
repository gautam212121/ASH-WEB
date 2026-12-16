'use client';
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteHeaderConfig } from "@/context/SiteContentContext"
import { buildWhatsAppUrl } from "@/lib/data"
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { lang, toggleLang, t } = useLanguage()
  const siteHeader = useSiteHeaderConfig()
  const pathname = usePathname() || "/"
  const currentPath = pathname
  const isDarkHeroTop = currentPath === "/" && !scrolled

  const showPhoneInHeader = siteHeader.showPhoneInHeader && Boolean(String(siteHeader.phone).trim())
  const telHref = `tel:${String(siteHeader.phone).replace(/[^\d+]/g, '')}`
  const whatsappText = siteHeader.whatsappLabel || t.nav.whatsapp
  const ctaText = siteHeader.ctaLabel || t.nav.consultation

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const links = siteHeader.navLinks
    .filter(item => item.enabled !== false)
    .map(item => ({
      to: item.to,
      label: lang === "hi" ? (item.labelHi || item.labelEn) : item.labelEn,
      isExternal: /^https?:\/\//i.test(item.to)
    }))

  const isActive = (targetPath) => {
    if (targetPath === "/" && currentPath === "/") return true
    if (targetPath !== "/" && !/^https?:\/\//i.test(targetPath) && currentPath.startsWith(targetPath)) return true
    if (targetPath === "/portfolio" && currentPath.startsWith("/case-studies")) return true
    if (targetPath === "/packages" && currentPath.startsWith("/pricing")) return true
    if (targetPath === "/reviews" && currentPath.startsWith("/testimonials")) return true
    if (targetPath === "/process" && currentPath.startsWith("/how-it-works")) return true
    return false
  }

  return (
    <header className="fixed top-0 inset-x-0 z-50 pt-3 px-3 sm:px-6 transition-all duration-300">
      <div
        className={`max-w-7xl mx-auto rounded-2xl px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 transition-all duration-300 ${
          isDarkHeroTop
            ? "bg-[#0b0b14]/70 backdrop-blur-md border border-white/10 text-white"
            : "bg-white/95 backdrop-blur-md border border-slate-100 text-slate-900 shadow-md shadow-slate-200/50"
        }`}
      >
        <Link href="/" className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          <div className="w-8 h-8 rounded-xl bg-violet-700 flex items-center justify-center text-white font-display font-black text-sm shadow-sm">
            {siteHeader.brandShort}
          </div>
          <span className={`font-display font-extrabold text-lg tracking-tight ${isDarkHeroTop ? "text-white" : "text-slate-900"}`}>
            {siteHeader.brandName}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-4 xl:gap-5">
          {links.map(l => (
            l.isExternal ? (
              <a
                key={l.to + l.label}
                href={l.to}
                target="_blank"
                rel="noopener noreferrer"
                className={`whitespace-nowrap text-[13px] font-medium transition-colors ${
                  isDarkHeroTop ? "text-slate-200 hover:text-white" : "text-slate-600 hover:text-violet-700"
                }`}
              >
                {l.label}
              </a>
            ) : (
              <Link
                key={l.to + l.label}
                href={l.to}
                className={`whitespace-nowrap text-[13px] font-medium transition-colors ${
                  isActive(l.to)
                    ? (isDarkHeroTop ? "text-violet-300 font-bold" : "text-violet-700 font-bold")
                    : (isDarkHeroTop ? "text-slate-200 hover:text-white" : "text-slate-600 hover:text-violet-700")
                }`}
              >
                {l.label}
              </Link>
            )
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggleLang}
            className={`whitespace-nowrap px-2.5 py-1.5 text-xs font-semibold rounded-full border transition-all cursor-pointer ${
              isDarkHeroTop
                ? "border-white/20 text-slate-200 hover:border-white/40 hover:bg-white/10"
                : "border-slate-200 text-slate-700 hover:border-violet-500 hover:text-violet-700 hover:bg-violet-50/50"
            }`}
            title="Toggle Language / भाषा बदलें"
            aria-label="Toggle language"
          >
            {t.nav.langSwitch}
          </button>

          {showPhoneInHeader && (
            <a
              href={telHref}
              className={`hidden xl:flex items-center px-3 py-1.5 rounded-full border text-xs font-bold transition-all whitespace-nowrap ${
                isDarkHeroTop
                  ? "border-white/20 bg-white/5 text-white hover:bg-white/15"
                  : "border-slate-200 bg-slate-50/80 text-slate-800 hover:border-violet-400"
              }`}
              title={lang === "hi" ? "सीधे कॉल करें" : "Call Us"}
            >
              <span>{siteHeader.phone}</span>
            </a>
          )}

          <a
            href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className={`hidden sm:flex whitespace-nowrap border text-xs font-semibold px-3 py-1.5 rounded-full items-center transition-all ${
              isDarkHeroTop
                ? "border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200"
                : "border-emerald-300 bg-emerald-50/60 hover:bg-emerald-50 text-emerald-700"
            }`}
          >
            <span>{whatsappText}</span>
          </a>

          <Link
            href="/contact"
            className="hidden sm:inline-flex whitespace-nowrap bg-violet-700 hover:bg-violet-600 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-md shadow-violet-900/25 transition-all"
          >
            {ctaText}
          </Link>

          <button
            onClick={() => setOpen(!open)}
            className={`lg:hidden p-2 transition-colors ${isDarkHeroTop ? "text-white hover:text-violet-300" : "text-slate-700 hover:text-violet-700"}`}
            aria-label="Menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden max-w-7xl mx-auto mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl p-4 animate-slide-up">
          <div className="flex flex-col gap-1.5">
            {links.map(l => (
              l.isExternal ? (
                <a
                  key={l.to + l.label}
                  href={l.to}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="py-2 px-3 rounded-lg font-medium transition-colors text-sm text-slate-700 hover:bg-slate-50"
                >
                  {l.label}
                </a>
              ) : (
                <Link
                  key={l.to + l.label}
                  href={l.to}
                  onClick={() => setOpen(false)}
                  className={`py-2 px-3 rounded-lg font-medium transition-colors text-sm ${
                    isActive(l.to)
                      ? "bg-violet-50 text-violet-700 font-bold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {l.label}
                </Link>
              )
            ))}
            <div className="flex flex-col gap-2 pt-3 border-t border-slate-100">
              {showPhoneInHeader && (
                <a
                  href={telHref}
                  className="border border-slate-200 bg-slate-50 text-slate-800 py-2.5 rounded-xl font-bold text-center text-sm"
                >
                  {siteHeader.phone}
                </a>
              )}
              <a
                href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-emerald-300 bg-emerald-50 text-emerald-700 py-2.5 rounded-xl font-semibold text-center text-sm"
              >
                {whatsappText}
              </a>
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="bg-violet-700 text-white py-2.5 rounded-xl font-semibold text-center shadow-md text-sm"
              >
                {ctaText}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
