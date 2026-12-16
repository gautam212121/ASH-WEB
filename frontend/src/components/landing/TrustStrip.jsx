'use client';
import { useLanguage } from "@/context/LanguageContext"
import { useSiteContent } from "@/context/SiteContentContext"

export default function TrustStrip() {
  const { t } = useLanguage()
  const siteContent = useSiteContent()
  const trustCms = siteContent?.trust || {}
  const notice = trustCms.notice || t.trustStrip.notice
  const pillars = Array.isArray(trustCms.pillars) ? trustCms.pillars : []
  const items = (Array.isArray(trustCms.items) ? trustCms.items : []).filter(i => i && i.isActive !== false)

  return (
    <section className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 py-8 shadow-inner">
      <div className="container-custom">
        {notice && (
          <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 text-center backdrop-blur-xs">
            <p className="text-xs sm:text-sm font-semibold text-white">
              {notice}
            </p>
          </div>
        )}

        {pillars.length > 0 && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-white pb-6 border-b border-blue-700/60">
            {pillars.map((pillar, i) => (
              <div key={i} className="text-center">
                <div className="text-xl sm:text-2xl md:text-3xl font-display font-extrabold tracking-tight">
                  {pillar.value}
                </div>
                <div className="text-xs md:text-sm text-blue-100 mt-1 font-medium">
                  {pillar.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {items.length > 0 && (
          <div className="pt-6 text-center">
            {trustCms.logosTitle && (
              <p className="text-xs font-semibold text-blue-200 uppercase tracking-widest mb-4">
                {trustCms.logosTitle}
              </p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {items.map((c, i) => (
                <div
                  key={c.id || i}
                  className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl px-3 py-2.5 text-center"
                >
                  <div className="text-xs font-bold text-white truncate">{c.name}</div>
                  {(c.city || c.type) && (
                    <div className="text-[10px] text-blue-200 truncate">
                      {[c.city, c.type].filter(Boolean).join(' • ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
