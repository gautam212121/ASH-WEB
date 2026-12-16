'use client';
import { useEffect, useState } from "react"
import { Menu, X, MessageCircle, Globe, ArrowRight, Phone } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"
import { CONTACT, buildWhatsAppUrl } from "@/lib/data"
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { lang, toggleLang, t } = useLanguage()
  const siteContent = useSiteContent()
  const headerPhone = siteContent?.header?.phone !== undefined ? siteContent.header.phone : CONTACT.phone
  const headerWhatsapp = siteContent?.header?.whatsapp !== undefined ? siteContent.header.whatsapp : CONTACT.whatsapp
  const showPhoneInHeader = siteContent?.header?.showPhoneInHeader !== false && Boolean(String(headerPhone).trim())
  const telHref = `tel:${String(headerPhone).replace(/[^\d+]/g, '')}`
  const pathname = usePathname() || "/";
  const currentPath = pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const links = [
    { to: "/services", label: t.nav.services },
    { to: "/portfolio", label: t.nav.portfolio },
    { to: "/packages", label: t.nav.packages },
    { to: "/reviews", label: t.nav.reviews },
    { to: "/process", label: t.nav.process },
    { to: "/faq", label: t.nav.faq }
  ]

  const isActive = (targetPath) => {
    if (targetPath === "/" && currentPath === "/") return true
    if (targetPath !== "/" && currentPath.startsWith(targetPath)) return true
    if (targetPath === "/portfolio" && currentPath.startsWith("/case-studies")) return true
    if (targetPath === "/packages" && currentPath.startsWith("/pricing")) return true
    if (targetPath === "/reviews" && currentPath.startsWith("/testimonials")) return true
    if (targetPath === "/process" && currentPath.startsWith("/how-it-works")) return true
    return false
  }

  return (
    <header className="fixed top-0 inset-x-0 z-50 pt-3 md:pt-4 px-3 sm:px-6 transition-all duration-300">
      <div className={`max-w-6xl mx-auto bg-white/95 backdrop-blur-md border border-slate-100 rounded-2xl md:rounded-3xl px-4 sm:px-6 py-2.5 flex items-center justify-between transition-all duration-300 ${scrolled ? "shadow-md shadow-slate-200/50" : "shadow-sm"}`}>
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-display font-black text-base shadow-sm group-hover:scale-105 transition-transform">
            A
          </div>
          <span className="font-display font-extrabold text-xl text-slate-900 tracking-tight">
            ASH<span className="text-blue-600">Web</span>
          </span>
        </Link>

        {/* Center Nav links */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6">
          {links.map(l => (
            <Link
              key={l.to}
              href={l.to}
              className={`text-sm font-medium transition-colors ${
                isActive(l.to)
                  ? "text-blue-600 font-bold"
                  : "text-slate-600 hover:text-blue-600"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Right Action buttons */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Language Switcher */}
          <button
            onClick={toggleLang}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50/50 transition-all cursor-pointer shadow-2xs"
            title="Toggle Language / भाषा बदलें"
            aria-label="Toggle language"
          >
            <Globe size={13} className="text-blue-600 shrink-0" />
            <span>{t.nav.langSwitch}</span>
          </button>

          {/* Dynamic Phone Contact */}
          {showPhoneInHeader && (
            <a
              href={telHref}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/80 hover:border-blue-400 hover:bg-blue-50 text-slate-800 text-xs font-bold transition-all shadow-2xs whitespace-nowrap"
              title={lang === "hi" ? "सीधे कॉल करें" : "Call Us"}
            >
              <Phone size={13} className="text-blue-600 shrink-0" />
              <span>{headerPhone}</span>
            </a>
          )}

          {/* WhatsApp CTA */}
          <a
            href={buildWhatsAppUrl(lang, '', headerWhatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex border border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-600 text-xs md:text-sm font-semibold px-3 py-2 rounded-xl items-center gap-1.5 transition-all shadow-sm"
          >
            <MessageCircle size={15} className="text-emerald-500" />
            <span>{t.nav.whatsapp}</span>
          </a>

          {/* Free Consultation CTA */}
          <Link
            href="/contact"
            className="hidden sm:inline-flex bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-semibold px-3.5 py-2 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            {t.nav.consultation}
          </Link>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden p-2 text-slate-700 hover:text-blue-600 transition-colors"
            aria-label="Menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="lg:hidden max-w-6xl mx-auto mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl p-4 animate-slide-up">
          <div className="flex flex-col gap-1.5">
            {links.map(l => (
              <Link
                key={l.to}
                href={l.to}
                onClick={() => setOpen(false)}
                className={`py-2 px-3 rounded-lg font-medium transition-colors text-sm ${
                  isActive(l.to)
                    ? "bg-blue-50 text-blue-600 font-bold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-3 border-t border-slate-100">
              {showPhoneInHeader && (
                <a
                  href={telHref}
                  className="border border-slate-200 bg-slate-50 text-slate-800 py-2.5 rounded-xl font-bold text-center flex items-center justify-center gap-2 text-sm"
                >
                  <Phone size={15} className="text-blue-600" />
                  <span>{headerPhone}</span>
                </a>
              )}
              <a
                href={buildWhatsAppUrl(lang, '', headerWhatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-emerald-300 bg-emerald-50 text-emerald-600 py-2.5 rounded-xl font-semibold text-center flex items-center justify-center gap-2 text-sm"
              >
                <MessageCircle size={16} />
                <span>{t.nav.whatsapp}</span>
              </a>
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="bg-blue-600 text-white py-2.5 rounded-xl font-semibold text-center shadow-md shadow-blue-500/20 text-sm flex items-center justify-center gap-1.5"
              >
                <span>{t.nav.consultation}</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
