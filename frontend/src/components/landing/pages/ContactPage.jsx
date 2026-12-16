'use client';
import { Phone, Mail, MessageCircle, MapPin, Clock, Sparkles } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"
import { CONTACT, buildWhatsAppUrl } from "@/lib/data"
import LeadForm from "@/components/landing/LeadForm"

export default function ContactPage() {
  const { lang } = useLanguage()
  const siteContent = useSiteContent()
  const activePhone = siteContent?.header?.phone || CONTACT.phone
  const activeWhatsapp = siteContent?.header?.whatsapp || CONTACT.whatsapp
  const activeEmail = siteContent?.header?.email || CONTACT.email

  const contactCards = [
    {
      icon: MessageCircle,
      title: lang === "hi" ? "व्हाट्सएप पर संपर्क" : "WhatsApp Direct",
      value: activePhone,
      desc: lang === "hi" ? "IT सर्विसेज व प्रोजेक्ट चर्चा के लिए" : "Direct communication for IT service requirements",
      cta: lang === "hi" ? "WhatsApp खोलें" : "Open WhatsApp",
      href: buildWhatsAppUrl(lang, '', activeWhatsapp),
      color: "border-emerald-200 bg-emerald-50/50 text-emerald-700 hover:bg-emerald-50"
    },
    {
      icon: Phone,
      title: lang === "hi" ? "सीधा फोन कॉल" : "Direct Phone Call",
      value: activePhone,
      desc: lang === "hi" ? "सोमवार–शनिवार, सुबह 9 से रात 8 बजे" : "Mon–Sat, 9:00 AM – 8:00 PM IST",
      cta: lang === "hi" ? "कॉल करें" : "Call Now",
      href: `tel:${String(activePhone).replace(/[^\d+]/g, "")}`,
      color: "border-blue-200 bg-blue-50/50 text-blue-700 hover:bg-blue-50"
    },
    {
      icon: Mail,
      title: lang === "hi" ? "ऑफिशियल ईमेल" : "Technical Email Inquiries",
      value: activeEmail,
      desc: lang === "hi" ? "टेक्निकल स्कोप, सॉफ्टवेयर व IT सपोर्ट के लिए" : "For technical scopes, software specs & IT proposals",
      cta: lang === "hi" ? "ईमेल भेजें" : "Send Email",
      href: `mailto:${activeEmail}`,
      color: "border-purple-200 bg-purple-50/50 text-purple-700 hover:bg-purple-50"
    }
  ]

  return (
    <div className="pt-28 md:pt-36 pb-20">
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <Sparkles size={15} className="text-blue-600" />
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

      <section className="container-custom max-w-5xl mx-auto mb-16">
        <div className="grid md:grid-cols-3 gap-6">
          {contactCards.map((card, idx) => {
            const Icon = card.icon
            return (
              <a
                key={idx}
                href={card.href}
                target={card.icon === MessageCircle ? "_blank" : undefined}
                rel={card.icon === MessageCircle ? "noopener noreferrer" : undefined}
                className={`p-6 rounded-2xl border transition-all duration-300 block shadow-sm hover:shadow-md hover:-translate-y-1 ${card.color}`}
              >
                <div className="w-10 h-10 rounded-xl bg-white shadow-2xs flex items-center justify-center mb-4">
                  <Icon size={20} />
                </div>
                <h3 className="font-display font-bold text-slate-900 text-base mb-1">
                  {card.title}
                </h3>
                <p className="font-display font-extrabold text-slate-900 text-lg mb-2">
                  {card.value}
                </p>
                <p className="text-xs text-slate-600 mb-4">
                  {card.desc}
                </p>
                <span className="text-xs font-bold uppercase tracking-wider underline">
                  {card.cta} →
                </span>
              </a>
            )
          })}
        </div>
      </section>

      <section className="container-custom max-w-5xl mx-auto mb-16">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <MapPin size={24} />
            </div>
            <div>
              <h4 className="font-display font-bold text-slate-900 text-base">
                {lang === "hi" ? "IT सर्विसेज व सॉफ्टवेयर डिलीवरी" : "Dedicated IT Services & Engineering Delivery"}
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Web Portals • Custom Software • CRM / ERP • APIs & Cloud • QA & Maintenance
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 text-xs font-semibold px-4 py-2 rounded-xl border border-emerald-200">
            <Clock size={15} className="text-emerald-600" />
            <span>{lang === "hi" ? "सोमवार–शनिवार: 9am – 8pm IST" : "Mon–Sat: 9:00 AM – 8:00 PM IST"}</span>
          </div>
        </div>
      </section>

      <LeadForm />
    </div>
  )
}
