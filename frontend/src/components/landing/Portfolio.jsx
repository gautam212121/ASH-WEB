'use client';
import { useState } from "react";
import { ExternalLink, TrendingUp, CheckCircle2, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteContent } from "@/context/SiteContentContext";
import { resolveMediaUrl } from "@/lib/api";
import LeadForm from "@/components/landing/LeadForm";

export default function Portfolio() {
  const { lang, t } = useLanguage();
  const port = t.portfolio;
  const siteContent = useSiteContent();
  const [selectedProject, setSelectedProject] = useState(null);

  const items = Array.isArray(siteContent?.portfolio?.items)
    ? siteContent.portfolio.items.filter(item => item && item.isActive !== false)
    : [];

  return (
    <section id="portfolio" className="section bg-white border-t border-slate-200">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="section-tag">
            {port.tag}
          </span>
          <h2 className="section-title">
            {port.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
              {port.titleHighlight}
            </span>
          </h2>
          <p className="section-subtitle mx-auto">
            {port.subtitle}
          </p>
        </div>

        {/* Portfolio Cards Grid */}
        {!siteContent?.isContentLoaded ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[0, 1, 2].map(idx => (
              <div key={idx} className="h-80 rounded-3xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="max-w-xl mx-auto rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              {lang === 'hi' ? 'अभी कोई पोर्टफोलियो प्रोजेक्ट पब्लिश नहीं किया गया है।' : 'No portfolio projects published yet.'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {lang === 'hi' ? 'एडमिन डैशबोर्ड से नए प्रोजेक्ट कार्ड्स जोड़ें।' : 'Add project cards dynamically from the Admin Dashboard.'}
            </p>
          </div>
        ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {items.map((item, i) => {
            const imgSrc = item.imageUrl ? resolveMediaUrl(item.imageUrl) : "";
            const tags = Array.isArray(item.tags) ? item.tags : [];
            return (
              <div
                key={item.id || i}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:shadow-xl hover:border-blue-300 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group overflow-hidden"
              >
                <div>
                  {/* Visual Preview Stage */}
                  <div
                    className={`h-44 rounded-2xl bg-gradient-to-br ${item.gradient || 'from-blue-600 to-cyan-500'} flex items-center justify-center mb-5 group-hover:scale-[1.02] transition-transform duration-500 relative overflow-hidden shadow-inner`}
                  >
                    {imgSrc ? (
                      <img src={imgSrc} alt={item.title || item.client || 'Project preview'} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-6xl drop-shadow-lg select-none">{item.emoji || '💻'}</span>
                    )}
                    {item.category && (
                      <div className="absolute top-3 left-3 bg-black/45 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                        {item.category}
                      </div>
                    )}
                    {item.city && (
                      <div className="absolute bottom-3 right-3 bg-black/55 backdrop-blur-md text-white text-[10px] font-medium px-2 py-0.5 rounded-md">
                        📍 {item.city}
                      </div>
                    )}
                  </div>

                  {/* Client Name & Project Title */}
                  <div className="mb-3">
                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                      {item.client}
                    </span>
                    <h3 className="text-lg font-display font-bold text-slate-900 leading-snug mt-1">
                      {item.title}
                    </h3>
                  </div>

                  {/* Highlighted Result Achieved */}
                  {(item.result || item.metric) && (
                    <div className="mt-3 bg-emerald-50 border border-emerald-200/80 rounded-xl p-3">
                      {item.result && (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                          <TrendingUp size={15} className="text-emerald-600 shrink-0" />
                          <span>{item.result}</span>
                        </div>
                      )}
                      {item.metric && (
                        <div className="text-[11px] font-semibold text-emerald-700 mt-0.5 pl-5">
                          {item.metric}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Feature Tags */}
                  {tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {tags.map((tg, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md"
                        >
                          <CheckCircle2 size={11} className="text-blue-600" />
                          {tg}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Link -> Opens Contact Form Pre-filled */}
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(item)}
                    className="w-full inline-flex items-center justify-between text-xs sm:text-sm font-bold text-blue-700 hover:text-blue-800 group/link transition-colors cursor-pointer"
                  >
                    <span>{port.ctaLabel}</span>
                    <ExternalLink
                      size={14}
                      className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform"
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>

      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative my-auto w-full max-w-2xl rounded-3xl border border-slate-200 bg-slate-50 shadow-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3.5">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {selectedProject.title || selectedProject.client}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {lang === "hi" ? "इसी तरह का प्रोजेक्ट बनवाने के लिए फॉर्म भरें" : "Request a similar project build"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close modal"
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4 sm:p-6 max-h-[82vh] overflow-y-auto">
              <LeadForm
                compactModal
                initialRequirement={`${selectedProject.category ? `${selectedProject.category}: ` : ''}${selectedProject.title || selectedProject.client || ''}`.trim()}
                onSuccessClose={() => setSelectedProject(null)}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
