'use client';
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent, useSiteHeaderConfig } from "@/context/SiteContentContext"
import { buildWhatsAppUrl } from "@/lib/data"
import LeadForm from "@/components/landing/LeadForm"

export default function ServicesPage() {
  const { lang, t } = useLanguage()
  const siteContent = useSiteContent()
  const siteHeader = useSiteHeaderConfig()
  const cms = siteContent?.services || {}
  const items = (Array.isArray(cms.items) ? cms.items : []).filter(item => item && item.isActive !== false)

  return (
    <div className="pt-32 pb-16">
      <section className="bg-gradient-to-b from-slate-50 via-white to-white py-14 border-b border-slate-200">
        <div className="container-custom text-center max-w-3xl mx-auto">
          <span className="section-tag">
            {cms.tag || t.services.tag}
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
            {cms.title || t.services.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {cms.titleHighlight || t.services.titleHighlight}
            </span>
          </h1>
          <p className="section-subtitle mx-auto mt-4">
            {cms.subtitle || t.services.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#contact" className="btn btn-primary btn-md rounded-xl">
              <span>{lang === "hi" ? "IT आवश्यकता साझा करें" : "Submit IT Requirement"}</span>
              <ArrowRight size={16} className="ml-1" />
            </a>
            <a
              href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-md rounded-xl"
            >
              <span>{lang === "hi" ? "WhatsApp पर बात करें" : "Discuss on WhatsApp"}</span>
            </a>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container-custom space-y-8 max-w-5xl">
          {!siteContent._loaded ? (
            <div className="space-y-4">
              {[1, 2, 3].map(n => (
                <div key={n} className="h-40 rounded-3xl border border-slate-200 bg-slate-50 animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
              <p className="text-sm font-semibold text-slate-700">
                {lang === "hi" ? "अभी कोई IT सर्विस जोड़ी नहीं गई है।" : "No IT services published yet."}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                {lang === "hi"
                  ? "एडमिन पैनल → Website Content → IT Services से जोड़ें।"
                  : "Add services from Admin → Website Content → IT Services."}
              </p>
            </div>
          ) : (
            items.map((srv, idx) => {
              const titleText = typeof srv === 'string' ? srv : (srv.title || srv.name);
              const badge = typeof srv === 'object' ? srv.badge : '';
              const desc = typeof srv === 'object' ? srv.desc : '';
              const deliverables = typeof srv === 'object' && Array.isArray(srv.deliverables) ? srv.deliverables : [];

              return (
                <div
                  key={srv?.id || idx}
                  className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-xs hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                    <div>
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        IT Category 0{idx + 1}
                      </span>
                      <h2 className="text-2xl font-display font-bold text-slate-900 mt-2">
                        {titleText}
                      </h2>
                    </div>
                    {badge && (
                      <span className="text-xs font-bold text-blue-800 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl w-fit">
                        {badge}
                      </span>
                    )}
                  </div>

                  {desc && (
                    <p className="mt-5 text-slate-600 text-sm sm:text-base leading-relaxed">
                      {desc}
                    </p>
                  )}

                  {deliverables.length > 0 && (
                    <div className="mt-6">
                      <div className="grid sm:grid-cols-2 gap-2.5">
                        {deliverables.map((del, dIdx) => (
                          <div key={dIdx} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                            <span>{del}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs text-slate-500 font-medium">
                      {lang === "hi" ? "केवल IT सर्विसेज" : "IT Services Only"}
                    </span>
                    <a href="#contact" className="btn btn-primary btn-sm rounded-xl font-semibold">
                      <span>{lang === "hi" ? "टेक्निकल प्रपोजल लें" : "Request Technical Scope"}</span>
                      <ArrowRight size={14} className="ml-1" />
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      <LeadForm />
    </div>
  )
}
