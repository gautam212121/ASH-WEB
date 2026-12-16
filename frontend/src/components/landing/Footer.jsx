'use client';
import { Phone, Mail, MessageCircle, MapPin, Shield } from "lucide-react"

function InstagramIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedinIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"
import { CONTACT, buildWhatsAppUrl } from "@/lib/data"
import Link from "next/link";

export default function Footer() {
  const { lang, t } = useLanguage()
  const siteContent = useSiteContent()
  const activePhone = siteContent?.header?.phone || CONTACT.phone
  const activeWhatsapp = siteContent?.header?.whatsapp || CONTACT.whatsapp
  const activeEmail = siteContent?.header?.email || CONTACT.email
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

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-900">
      <div className="container-custom py-14 md:py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1 — About ASHWeb & Social Proof (lg:col-span-4) */}
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-2.5 group w-fit">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-display font-black text-sm shadow-sm">
                A
              </div>
              <span className="text-xl font-display font-extrabold text-white tracking-tight">
                ASH<span className="text-blue-500">Web</span>
              </span>
            </Link>
            <p className="mt-4 text-xs sm:text-sm leading-relaxed text-slate-400 max-w-sm">
              {foot.brandDesc}
            </p>

            {/* Social Proof Icons: WhatsApp, Instagram, LinkedIn */}
            <div className="mt-6 flex items-center gap-3">
              <a
                href={buildWhatsAppUrl(lang, '', activeWhatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 text-emerald-400 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition-all shadow-2xs"
                aria-label="WhatsApp"
              >
                <MessageCircle size={17} />
              </a>
              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 text-pink-400 hover:bg-pink-600 hover:text-white flex items-center justify-center transition-all shadow-2xs"
                aria-label="Instagram"
              >
                <InstagramIcon size={17} />
              </a>
              <a
                href={CONTACT.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 text-blue-400 hover:bg-blue-600 hover:text-white flex items-center justify-center transition-all shadow-2xs"
                aria-label="LinkedIn"
              >
                <LinkedinIcon size={17} />
              </a>
            </div>

            <div className="mt-6 inline-flex items-center gap-2 bg-slate-900/80 border border-slate-800/80 px-3 py-1.5 rounded-lg text-[11px] text-slate-300">
              <Shield size={13} className="text-emerald-400 shrink-0" />
              <span>{lang === "hi" ? "केवल IT सर्विसेज के लिए प्रदान किया गया प्रोजेक्ट" : "Provided for IT Services Only"}</span>
            </div>
          </div>

          {/* Column 2 — Services (lg:col-span-3) */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider mb-5">
              {foot.servicesTitle}
            </h4>
            <ul className="space-y-2.5">
              {serviceLinks.map((s, i) => (
                <li key={i}>
                  <Link
                    href={s.to}
                    className="text-xs sm:text-sm text-slate-400 hover:text-white hover:pl-1 transition-all"
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Portfolio Categories (lg:col-span-2) */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider mb-5">
              {foot.portfolioTitle}
            </h4>
            <ul className="space-y-2.5">
              {portfolioLinks.map((p, i) => (
                <li key={i}>
                  <Link
                    href={p.to}
                    className="text-xs sm:text-sm text-slate-400 hover:text-white hover:pl-1 transition-all"
                  >
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Contact & Direct Actions (lg:col-span-3) */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider mb-5">
              {foot.contactTitle}
            </h4>
            <div className="space-y-3">
              <a
                href={`tel:${String(activePhone).replace(/[^\d+]/g, '')}`}
                className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-300 hover:text-white transition-colors"
              >
                <Phone size={14} className="text-blue-400 shrink-0" />
                <span>{activePhone}</span>
              </a>
              <a
                href={`mailto:${activeEmail}`}
                className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-300 hover:text-white transition-colors"
              >
                <Mail size={14} className="text-blue-400 shrink-0" />
                <span>{activeEmail}</span>
              </a>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-400">
                <MapPin size={14} className="text-emerald-400 shrink-0" />
                <span>{lang === "hi" ? "रिमोट व ऑन-साइट IT सेवाएं" : "Remote & Multi-Region IT Services"}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <Link
                href="/contact"
                className="btn btn-primary btn-sm w-full justify-center rounded-xl"
              >
                {t.nav.consultation}
              </Link>
              <a
                href={buildWhatsAppUrl(lang, '', activeWhatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm w-full justify-center rounded-xl"
              >
                <MessageCircle size={15} />
                <span>{t.nav.whatsapp}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Legal Links Bar */}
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

      {/* Bottom Bar */}
      <div className="border-t border-slate-900/60 bg-black/40">
        <div className="container-custom py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {year} ASHWeb Technologies India. {foot.copyright}</p>
          <p className="text-slate-500">
            {lang === "hi" ? "यह प्रोजेक्ट केवल IT सर्विसेज के लिए है" : "This project is provided for IT services only"}
          </p>
        </div>
      </div>
    </footer>
  )
}
