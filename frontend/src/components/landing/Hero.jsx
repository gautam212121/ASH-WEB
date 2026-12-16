'use client';

import { ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useSiteHeaderConfig } from '@/context/SiteContentContext';
import { buildWhatsAppUrl } from '@/lib/data';

export default function Hero() {
  const { lang, t } = useLanguage();
  const siteHeader = useSiteHeaderConfig();
  const h = t.hero;

  return (
    <section id="home" className="relative overflow-hidden bg-white pt-28 sm:pt-32 lg:pt-36">
      <div className="hero-grid-pattern pointer-events-none absolute inset-0 opacity-60" />
      <div className="hero-glow-blue pointer-events-none absolute -left-40 -top-48 h-[34rem] w-[34rem] opacity-70" />
      <div className="hero-glow-cyan pointer-events-none absolute -right-52 top-24 h-[36rem] w-[36rem] opacity-60" />

      <div className="container-custom relative">
        <div className="grid items-center gap-12 pb-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 lg:pb-20">
          <div className="max-w-2xl">
            <div className="hero-reveal inline-flex items-center rounded-full border border-blue-200 bg-blue-50/90 px-3.5 py-1.5 text-xs font-bold text-blue-800 shadow-xs">
              <span>{h.tag}</span>
            </div>

            <h1 className="hero-reveal hero-reveal-delay-1 mt-6 max-w-xl text-[2.5rem] font-extrabold leading-[1.08] tracking-[-0.04em] text-slate-950 sm:text-5xl lg:text-[3.65rem]">
              {h.titleLine1}
              <br />
              <span className="hero-gradient-text">{h.titleHighlight}</span>
              <br />
              {h.titleLine2}
            </h1>

            <p className="hero-reveal hero-reveal-delay-2 mt-6 max-w-xl text-base font-semibold leading-snug tracking-tight text-slate-800 sm:text-lg">
              {h.valuePill}
            </p>
            <p className="hero-reveal hero-reveal-delay-2 mt-3.5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              {h.subtitle}
            </p>

            <div className="hero-reveal hero-reveal-delay-3 mt-6 grid max-w-xl grid-cols-1 gap-2 text-sm font-medium text-slate-700 sm:grid-cols-2">
              {h.badges.map((point) => (
                <div key={point} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="hero-reveal hero-reveal-delay-3 mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#contact" className="btn btn-primary btn-lg group rounded-xl shadow-lg shadow-blue-700/20">
                {h.primaryCta}
                <ArrowRight size={17} className="ml-1.5 transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#portfolio" className="btn btn-secondary btn-lg rounded-xl">
                {h.secondaryCta}
              </a>
              <a
                href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg rounded-xl shadow-md shadow-emerald-500/15"
              >
                {h.whatsappCta}
              </a>
            </div>
            <p className="mt-4 text-xs font-medium text-slate-500">
              {h.supportingText}
            </p>
          </div>

          <div className="hero-dashboard relative mx-auto w-full max-w-[600px]">
            <div className="hero-dashboard-glow" />
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 shadow-[0_24px_70px_rgba(30,64,175,0.12)] backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                  <span className="text-xs font-bold tracking-tight text-slate-800">{h.panelTitle}</span>
                </div>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                  {h.panelBadge}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-950 p-5 text-white sm:col-span-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                    {h.panelMainLabel}
                  </div>
                  <div className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                    {h.panelMainTitle}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-slate-300">
                    {h.panelMainSub}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {['Next.js', 'React', 'Node.js', 'REST APIs', 'SQL / Prisma', 'Cloud & QA'].map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-[10px] font-semibold text-slate-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {h.panelCards.map((card) => (
                  <div key={card.label} className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
                    <div className="text-xs font-bold text-slate-900">{card.label}</div>
                    <div className="mt-1.5 text-[11px] leading-relaxed text-slate-600">{card.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="hero-reveal grid grid-cols-1 gap-6 border-t border-slate-200/80 py-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-slate-200/80">
          {h.bottomHighlights.map((item) => (
            <div key={item.value} className="text-center sm:px-6 sm:text-left">
              <div className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                {item.value}
              </div>
              <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
