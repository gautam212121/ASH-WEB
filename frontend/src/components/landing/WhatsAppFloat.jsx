'use client';
import { useState, useEffect } from "react"
import { MessageCircle } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"
import { CONTACT, buildWhatsAppUrl } from "@/lib/data"

export default function WhatsAppFloat() {
  const [visible, setVisible] = useState(false)
  const { lang } = useLanguage()
  const siteContent = useSiteContent()
  const activeWhatsapp = siteContent?.header?.whatsapp || CONTACT.whatsapp

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 1000)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <a
      href={buildWhatsAppUrl(lang, '', activeWhatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-[#25D366] hover:bg-[#20ba5a] text-white pl-4 pr-5 py-3 rounded-full shadow-xl shadow-emerald-500/30 hover:shadow-2xl hover:shadow-emerald-500/40 hover:-translate-y-1 transition-all duration-300 group"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle size={22} className="shrink-0" />
      <span className="text-sm font-semibold tracking-wide">
        {lang === "hi" ? "WhatsApp पर बात करें" : "Chat with us"}
      </span>
    </a>
  )
}
