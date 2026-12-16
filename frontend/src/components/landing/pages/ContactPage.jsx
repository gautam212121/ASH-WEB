'use client';
import { useLanguage } from "@/context/LanguageContext"
import { useSiteHeaderConfig } from "@/context/SiteContentContext"
import { buildWhatsAppUrl } from "@/lib/data"
import LeadForm from "@/components/landing/LeadForm"

export default function ContactPage() {
  const { lang } = useLanguage()
  const siteHeader = useSiteHeaderConfig()

  const contactCards = [
    {
      title: lang === "hi" ? "व्हाट्सएप पर संपर्क" : "WhatsApp Direct",
      value: `+${siteHeader.whatsapp}`,
      desc: lang === "hi" ? "IT सर्विसेज व प्रोजेक्ट चर्चा के लिए" : "Direct communication for IT service requirements",
      cta: lang === "hi" ? "WhatsApp खोलें" : "Open WhatsApp",
      href: buildWhatsAppUrl(lang, '', siteHeader.whatsapp),
      isExternal: true,
      color: "border-emerald-200 bg-emerald-50/50 text-emerald-700 hover:bg-emerald-50"
    },
    {
      title: lang === "hi" ? "सीधा फोन कॉल" : "Direct Phone Call",
      value: siteHeader.phone,
      desc: siteHeader.workingHours,
      cta: lang === "hi" ? "कॉल करें" : "Call Now",
      href: `tel:${String(siteHeader.phone).replace(/[^\d+]/g, "")}`,
      isExternal: false,
      color: "border-blue-200 bg-blue-50/50 text-blue-700 hover:bg-blue-50"
    },
    {
      title: lang === "hi" ? "ऑफिशियल ईमेल" : "Technical Email Inquiries",
      value: siteHeader.email,
      desc: lang === "hi" ? "टेक्निकल स्कोप, सॉफ्टवेयर व IT सपोर्ट के लिए" : "For technical scopes, software specs & IT proposals",
      cta: lang === "hi" ? "ईमेल भेजें" : "Send Email",
      href: `mailto:${siteHeader.email}`,
      isExternal: false,
      color: "border-purple-200 bg-purple-50/50 text-purple-700 hover:bg-purple-50"
    }
  ]

  const socialEntries = [
    { label: 'Instagram', href: siteHeader.socialLinks.instagram },
    { label: 'LinkedIn', href: siteHeader.socialLinks.linkedin },
    { label: 'GitHub', href: siteHeader.socialLinks.github },
    { label: 'X / Twitter', href: siteHeader.socialLinks.twitter },
    { label: 'YouTube', href: siteHeader.socialLinks.youtube },
    { label: 'Facebook', href: siteHeader.socialLinks.facebook }
  ].filter(item => Boolean(item.href))

  return (
    <div className="pt-28 md:pt-36 pb-20">
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <span>{lang === "hi" ? "यह प्रोजेक्ट केवल IT सर्विसेज के लिए है" : "This project is provided for IT services only"}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          {lang === "hi" ? "अपनी IT आवश्यकता पर" : "Discuss Your"}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
            {lang === "hi" ? "टेक्निकल टीम से बात करें" : "IT Services & Software Scope"}
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {lang === "hi"
            ? "वेब एप्लिकेशन, कस्टम CRM/ERP, बैकएंड API, क्लाउड या अन्य IT सर्विसेज के लिए अपनी आवश्यकता साझा करें।"
            : "Reach out for custom web applications, CRM/ERP platforms, backend APIs, cloud setup, QA, or other IT service categories."}
        </p>
      </section>

      <section className="container-custom max-w-5xl mx-auto mb-12">
        <div className="grid md:grid-cols-3 gap-6">
          {contactCards.map((card, idx) => (
            <a
              key={idx}
              href={card.href}
              target={card.isExternal ? "_blank" : undefined}
              rel={card.isExternal ? "noopener noreferrer" : undefined}
              className={`p-6 rounded-2xl border transition-all duration-300 block shadow-sm hover:shadow-md ${card.color}`}
            >
              <h3 className="font-display font-bold text-slate-900 text-base mb-1">
                {card.title}
              </h3>
              <p className="font-display font-extrabold text-slate-900 text-lg mb-2 break-words">
                {card.value}
              </p>
              <p className="text-xs text-slate-600 mb-4">
                {card.desc}
              </p>
              <span className="text-xs font-bold uppercase tracking-wider underline">
                {card.cta} →
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="container-custom max-w-5xl mx-auto mb-16 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-sm">
          <div>
            <h4 className="font-display font-bold text-slate-900 text-base">
              {siteHeader.location}
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Web Portals • Custom Software • CRM / ERP • APIs & Cloud • QA & Maintenance
            </p>
          </div>

          <div className="bg-emerald-50 text-emerald-800 text-xs font-semibold px-4 py-2 rounded-xl border border-emerald-200 shrink-0">
            {siteHeader.workingHours}
          </div>
        </div>

        {socialEntries.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <span className="text-sm font-bold text-slate-900">
              {lang === "hi" ? "सोशल मीडिया व लिंक:" : "Connect & Social Links:"}
            </span>
            <div className="flex flex-wrap gap-2">
              {socialEntries.map(item => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50 text-xs font-semibold text-slate-800 transition-all"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      <LeadForm />
    </div>
  )
}
