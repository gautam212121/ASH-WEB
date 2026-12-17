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

  const showPhoneInHeader = siteHeader.showPhoneInHeader && Boolean(String(siteHeader.phone).trim())
  const telHref = `tel:${String(siteHeader.phone).replace(/[^\d+]/g, '')}`
  const whatsappText = siteHeader.whatsappLabel || t.nav.whatsapp
  const ctaText = siteHeader.ctaLabel || t.nav.consultation

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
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
    <header
      className={`fixed top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-shadow duration-300 ${
        scrolled ? "shadow-md shadow-slate-200/50" : "shadow-xs"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-700 to-indigo-700 flex items-center justify-center text-white font-display font-black text-base shadow-sm">
            {siteHeader.brandShort}
          </div>
          <div className="leading-none">
            <span className="font-display font-extrabold text-lg text-slate-900 tracking-tight block">
              {siteHeader.brandName}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-700 block mt-0.5">
              IT Services
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-5 xl:gap-6">
          {links.map(l => (
            l.isExternal ? (
              <a
                key={l.to + l.label}
                href={l.to}
                target="_blank"
                rel="noopener noreferrer"
                className="whitespace-nowrap text-[13px] font-semibold tracking-wide text-slate-600 hover:text-blue-700 transition-colors"
              >
                {l.label}
              </a>
            ) : (
              <Link
                key={l.to + l.label}
                href={l.to}
                className={`whitespace-nowrap text-[13px] font-semibold tracking-wide transition-colors ${
                  isActive(l.to)
                    ? "text-blue-700"
                    : "text-slate-600 hover:text-blue-700"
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
            className="whitespace-nowrap px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:border-blue-500 hover:text-blue-700 hover:bg-blue-50/50 transition-all cursor-pointer"
            title="Toggle Language / भाषा बदलें"
            aria-label="Toggle language"
          >
            {t.nav.langSwitch}
          </button>

          {showPhoneInHeader && (
            <a
              href={telHref}
              className="hidden xl:flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50 text-slate-800 text-xs font-bold transition-all whitespace-nowrap"
              title={lang === "hi" ? "सीधे कॉल करें" : "Call Us"}
            >
              <span>{siteHeader.phone}</span>
            </a>
          )}

          <a
            href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex whitespace-nowrap border border-emerald-300 bg-emerald-50/60 hover:bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-1.5 rounded-lg items-center transition-all"
          >
            <span>{whatsappText}</span>
          </a>

          <Link
            href="/contact"
            className="hidden sm:inline-flex whitespace-nowrap bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm transition-all"
          >
            {ctaText}
          </Link>

          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden p-2 text-slate-700 hover:text-blue-700 transition-colors"
            aria-label="Menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-slate-100 bg-white shadow-xl p-4">
          <div className="max-w-7xl mx-auto flex flex-col gap-1.5">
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
                      ? "bg-blue-50 text-blue-700 font-bold"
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
                className="bg-blue-700 text-white py-2.5 rounded-xl font-semibold text-center shadow-md text-sm"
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
