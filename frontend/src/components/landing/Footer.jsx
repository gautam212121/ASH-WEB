'use client';
import { useLanguage } from "@/context/LanguageContext"
import { useSiteHeaderConfig } from "@/context/SiteContentContext"
import { buildWhatsAppUrl } from "@/lib/data"
import Link from "next/link";

export default function Footer() {
  const { lang, t } = useLanguage()
  const siteHeader = useSiteHeaderConfig()
  const foot = t.footer
  const year = 2026

  const serviceLinks = [
    { label: lang === "hi" ? "कस्टम वेब एप्लिकेशन" : "Custom Web Applications", to: "/services" },
    { label: lang === "hi" ? "CRM व ERP सॉफ्टवेयर" : "CRM & ERP Software Systems", to: "/services" },
    { label: lang === "hi" ? "बैकएंड API व डेटाबेस" : "Backend APIs & Databases", to: "/services" },
    { label: lang === "hi" ? "क्लाउड, DevOps व QA" : "Cloud, DevOps & QA Testing", to: "/services" },
    { label: lang === "hi" ? "IT सपोर्ट व मेंटेनेंस" : "IT Maintenance & Support", to: "/services" }
  ]

  const portfolioLinks = [
    { label: lang === "hi" ? "एंटरप्राइज सॉफ्टवेयर" : "Enterprise Software", to: "/portfolio" },
    { label: lang === "hi" ? "IT ऑपरेशंस मॉड्यूल्स" : "IT Operations Modules", to: "/portfolio" },
    { label: lang === "hi" ? "वेब व CMS प्लेटफॉर्म्स" : "Web & CMS Platforms", to: "/portfolio" },
    { label: lang === "hi" ? "API व ऑटोमेशन" : "APIs & Automation", to: "/portfolio" },
    { label: lang === "hi" ? "अन्य IT सर्विसेज" : "Other IT Categories", to: "/portfolio" }
  ]

  const legalLinks = [
    { label: foot.privacy, to: "/privacy-policy" },
    { label: foot.terms, to: "/terms-of-service" },
    { label: foot.refund, to: "/refund-policy" }
  ]

  const socialItems = [
    { key: 'whatsapp', label: 'WhatsApp', href: buildWhatsAppUrl(lang, '', siteHeader.whatsapp), tone: 'text-emerald-400 hover:bg-emerald-600 hover:text-white' },
    { key: 'instagram', label: 'Instagram', href: siteHeader.socialLinks.instagram, tone: 'text-pink-400 hover:bg-pink-600 hover:text-white' },
    { key: 'linkedin', label: 'LinkedIn', href: siteHeader.socialLinks.linkedin, tone: 'text-blue-400 hover:bg-blue-600 hover:text-white' },
    { key: 'github', label: 'GitHub', href: siteHeader.socialLinks.github, tone: 'text-slate-200 hover:bg-slate-700 hover:text-white' },
    { key: 'twitter', label: 'X / Twitter', href: siteHeader.socialLinks.twitter, tone: 'text-sky-400 hover:bg-sky-600 hover:text-white' },
    { key: 'youtube', label: 'YouTube', href: siteHeader.socialLinks.youtube, tone: 'text-red-400 hover:bg-red-600 hover:text-white' },
    { key: 'facebook', label: 'Facebook', href: siteHeader.socialLinks.facebook, tone: 'text-blue-300 hover:bg-blue-700 hover:text-white' }
  ].filter(item => Boolean(item.href))

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-900">
      <div className="container-custom py-14 md:py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-2.5 w-fit">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-display font-black text-sm shadow-sm">
                {siteHeader.brandShort}
              </div>
              <span className="text-xl font-display font-extrabold text-white tracking-tight">
                {siteHeader.brandName}
              </span>
            </Link>
            <p className="mt-4 text-xs sm:text-sm leading-relaxed text-slate-400 max-w-sm">
              {foot.brandDesc}
            </p>

            {socialItems.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {socialItems.map(item => (
                  <a
                    key={item.key}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-semibold transition-all ${item.tone}`}
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}

            <div className="mt-6 inline-block bg-slate-900/80 border border-slate-800/80 px-3 py-1.5 rounded-lg text-[11px] text-slate-300">
              {lang === "hi" ? "केवल IT सर्विसेज के लिए प्रदान किया गया प्रोजेक्ट" : "Provided for IT Services Only"}
            </div>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider mb-5">
              {foot.servicesTitle}
            </h4>
            <ul className="space-y-2.5">
              {serviceLinks.map((s, i) => (
                <li key={i}>
                  <Link
                    href={s.to}
                    className="text-xs sm:text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider mb-5">
              {foot.portfolioTitle}
            </h4>
            <ul className="space-y-2.5">
              {portfolioLinks.map((p, i) => (
                <li key={i}>
                  <Link
                    href={p.to}
                    className="text-xs sm:text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider mb-5">
              {foot.contactTitle}
            </h4>
            <div className="space-y-2.5 text-xs sm:text-sm">
              {siteHeader.phone && (
                <div>
                  <a
                    href={`tel:${String(siteHeader.phone).replace(/[^\d+]/g, '')}`}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {siteHeader.phone}
                  </a>
                </div>
              )}
              {siteHeader.email && (
                <div>
                  <a
                    href={`mailto:${siteHeader.email}`}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {siteHeader.email}
                  </a>
                </div>
              )}
              {siteHeader.location && (
                <div className="text-slate-400">
                  {siteHeader.location}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <Link
                href="/contact"
                className="btn btn-primary btn-sm w-full justify-center rounded-xl"
              >
                {siteHeader.ctaLabel || t.nav.consultation}
              </Link>
              <a
                href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm w-full justify-center rounded-xl"
              >
                <span>{siteHeader.whatsappLabel || t.nav.whatsapp}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-900 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-5">
            {legalLinks.map((l, i) => (
              <Link key={i} href={l.to} className="hover:text-slate-300 transition-colors">
                {l.label}
              </Link>
            ))}
          </div>
          <p className="text-[11px] text-slate-600">
            {foot.privacyNote}
          </p>
        </div>
      </div>

      <div className="border-t border-slate-900/60 bg-black/40">
        <div className="container-custom py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {year} {siteHeader.brandName}. {foot.copyright}</p>
          <p className="text-slate-500">
            {lang === "hi" ? "यह प्रोजेक्ट केवल IT सर्विसेज के लिए है" : "This project is provided for IT services only"}
          </p>
        </div>
      </div>
    </footer>
  )
}
