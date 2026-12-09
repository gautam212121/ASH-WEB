'use client';
import { Phone, Mail, MessageCircle, MapPin, Clock, ShieldCheck, Sparkles } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { CONTACT, buildWhatsAppUrl } from "@/lib/data"
import LeadForm from "@/components/landing/LeadForm"

export default function ContactPage() {
  const { lang, t } = useLanguage()

  const contactCards = [
    {
      icon: MessageCircle,
      title: lang === "hi" ? "व्हाट्सएप चैट (सबसे तेज)" : "WhatsApp Direct (Fastest)",
      value: "+91 98765 43210",
      desc: lang === "hi" ? "औसतन 5 मिनट में उत्तर" : "Average response in under 5 minutes",
      cta: lang === "hi" ? "WhatsApp खोलें" : "Open WhatsApp",
      href: buildWhatsAppUrl(lang),
      color: "border-emerald-200 bg-emerald-50/50 text-emerald-700 hover:bg-emerald-50"
    },
    {
      icon: Phone,
      title: lang === "hi" ? "सीधा फोन कॉल" : "Direct Phone Call",
      value: CONTACT.phone,
      desc: lang === "hi" ? "सुबह 9 बजे से रात 8 बजे तक" : "Mon–Sat, 9:00 AM – 8:00 PM IST",
      cta: lang === "hi" ? "कॉल करें" : "Call Now",
      href: `tel:${CONTACT.phone.replace(/\s+/g, "")}`,
      color: "border-blue-200 bg-blue-50/50 text-blue-700 hover:bg-blue-50"
    },
    {
      icon: Mail,
      title: lang === "hi" ? "ऑफिशियल ईमेल" : "Direct Email Inquiries",
      value: CONTACT.email,
      desc: lang === "hi" ? "विस्तृत आरएफपी व प्रपोजल के लिए" : "For RFPs, detailed specs & proposals",
      cta: lang === "hi" ? "ईमेल भेजें" : "Send Email",
      href: `mailto:${CONTACT.email}`,
      color: "border-purple-200 bg-purple-50/50 text-purple-700 hover:bg-purple-50"
    }
  ]

  return (
    <div className="pt-28 md:pt-36 pb-20">
      {/* Header */}
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <Sparkles size={15} className="text-blue-600" />
          <span>{lang === "hi" ? "हमसे संपर्क करें" : "Get In Touch"}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          {lang === "hi" ? "अपने प्रोजेक्ट के बारे में" : "Let's Engineer Your"}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
            {lang === "hi" ? "सीनियर टेक लीड से बात करें" : "High-Converting Business Website"}
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {lang === "hi"
            ? "15 मिनट में फ्री कंसल्टेशन, कॉम्पिटिटर एनालिसिस और कस्टम कोटेशन प्राप्त करें।"
            : "Get a free 15-minute digital growth audit, live demo walkthrough, and transparent fixed quote with zero sales pressure."}
        </p>
      </section>

      {/* 3 Direct Contact Cards */}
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

      {/* Service Location & Hours Info */}
      <section className="container-custom max-w-5xl mx-auto mb-16">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <MapPin size={24} />
            </div>
            <div>
              <h4 className="font-display font-bold text-slate-900 text-base">
                {lang === "hi" ? "पूरे भारत में क्लाइंट्स को सेवाएं" : "Serving Clients Across All Major Indian Cities"}
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Delhi NCR • Mumbai • Bengaluru • Hyderabad • Jaipur • Kolkata • Pune • Ahmedabad • Chennai
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 text-xs font-semibold px-4 py-2 rounded-xl border border-emerald-200">
            <Clock size={15} className="text-emerald-600" />
            <span>{lang === "hi" ? "सोमवार–शनिवार: 9am – 8pm IST" : "Mon–Sat: 9:00 AM – 8:00 PM IST"}</span>
          </div>
        </div>
      </section>

      {/* Full Lead Capture Form */}
      <LeadForm />
    </div>
  )
}

