'use client';

import { useRef } from 'react';
import { ArrowRight, Check, ChevronRight, Code2, Cpu, Database, Layers, MessageCircle, Server } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/data';

export default function Hero() {
  const { lang, t } = useLanguage();
  const h = t.hero;
  const visualRef = useRef(null);

  function handlePointerMove(event) {
    const visual = visualRef.current;
    if (!visual || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = visual.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    visual.style.setProperty('--parallax-x', `${x * 12}px`);
    visual.style.setProperty('--parallax-y', `${y * 12}px`);
  }

  function resetPointer() {
    if (!visualRef.current) return;
    visualRef.current.style.setProperty('--parallax-x', '0px');
    visualRef.current.style.setProperty('--parallax-y', '0px');
  }

  return (
    <section id="home" className="relative overflow-hidden bg-white pt-28 sm:pt-32 lg:pt-36">
      <div className="hero-grid-pattern pointer-events-none absolute inset-0 opacity-60" />
      <div className="hero-glow-blue pointer-events-none absolute -left-40 -top-48 h-[34rem] w-[34rem] opacity-70" />
      <div className="hero-glow-cyan pointer-events-none absolute -right-52 top-24 h-[36rem] w-[36rem] opacity-60" />

      <div className="container-custom relative">
        <div className="grid items-center gap-14 pb-16 lg:grid-cols-[0.94fr_1.06fr] lg:gap-10 lg:pb-20">
          <div className="max-w-2xl">
            <div className="hero-reveal inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/90 px-3.5 py-2 text-xs font-bold text-blue-800 shadow-sm">
              <Code2 size={15} className="text-blue-700 shrink-0" />
              <span>{h.tag}</span>
            </div>

            <h1 className="hero-reveal hero-reveal-delay-1 mt-6 max-w-xl text-[2.6rem] font-extrabold leading-[1.07] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-[3.75rem]">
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

            <div className="hero-reveal hero-reveal-delay-3 mt-6 grid max-w-xl grid-cols-1 gap-2.5 text-sm font-medium text-slate-700 sm:grid-cols-2">
              {h.badges.map((point) => (
                <div key={point} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check size={13} strokeWidth={3} />
                  </span>
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="hero-reveal hero-reveal-delay-3 mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#contact" className="btn btn-primary btn-lg group rounded-xl shadow-xl shadow-blue-700/20">
                {h.primaryCta}
                <ArrowRight size={17} className="ml-1.5 transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#portfolio" className="btn btn-secondary btn-lg rounded-xl">
                {h.secondaryCta}
                <ChevronRight size={17} className="ml-1 text-blue-600" />
              </a>
              <a
                href={buildWhatsAppUrl(lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg rounded-xl shadow-lg shadow-emerald-500/20"
              >
                <MessageCircle size={17} className="mr-1.5" />
                {h.whatsappCta}
              </a>
            </div>
            <p className="mt-4 text-xs font-medium text-slate-500">
              {h.supportingText}
            </p>
          </div>

          <div
            ref={visualRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetPointer}
            className="hero-dashboard relative mx-auto min-h-[420px] w-full max-w-[620px] sm:min-h-[500px]"
          >
            <div className="hero-dashboard-glow" />
            <div className="hero-dashboard-window absolute left-[7%] top-[12%] w-[86%] overflow-hidden rounded-2xl border border-white/80 bg-white/95 shadow-[0_30px_90px_rgba(30,64,175,0.2)] backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                  <span className="text-xs font-bold tracking-tight text-slate-800">{h.panelTitle}</span>
                </div>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                  {h.panelBadge}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-950 p-4 text-white sm:col-span-3">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                    <span>{h.panelMainLabel}</span>
                    <Layers size={14} className="text-cyan-300" />
                  </div>
                  <div className="mt-2.5 text-xl font-bold tracking-tight sm:text-2xl">
                    {h.panelMainTitle}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-slate-300">
                    {h.panelMainSub}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {['Next.js', 'React', 'Node.js', 'REST APIs', 'SQL / Prisma', 'Cloud & QA'].map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-slate-800 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {h.panelCards.map((card, idx) => {
                  const CardIcon = idx === 0 ? Code2 : idx === 1 ? Cpu : Database;
                  const iconColor = idx === 0 ? 'text-blue-600' : idx === 1 ? 'text-emerald-600' : 'text-indigo-600';
                  return (
                    <div key={card.label} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <CardIcon size={17} className={iconColor} />
                      <div className="mt-3 text-xs font-bold text-slate-900">{card.label}</div>
                      <div className="mt-1 text-[10px] leading-snug text-slate-500">{card.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {h.floatCards.map((card, index) => (
              <div
                key={card.title}
                className={`hero-float-card hero-float-${index + 1} absolute z-10 rounded-xl border border-white/90 bg-white/95 p-3 shadow-[0_18px_45px_rgba(15,23,42,0.14)] backdrop-blur-md`}
              >
                <div className="flex items-start gap-2.5">
                  <span className={`hero-card-icon hero-card-icon-${card.tone} flex h-8 w-8 items-center justify-center rounded-lg text-base`}>
                    {card.icon}
                  </span>
                  <div>
                    <div className="whitespace-nowrap text-[11px] font-bold text-slate-900">{card.title}</div>
                    <div className="mt-1 whitespace-nowrap text-[10px] font-medium text-slate-500">{card.detail}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-reveal grid grid-cols-1 gap-6 border-t border-slate-200/80 py-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-slate-200/80">
          {h.bottomHighlights.map((item) => (
            <div key={item.value} className="text-center sm:px-6 sm:text-left">
              <div className="flex items-center justify-center gap-2 text-xl font-extrabold tracking-tight text-slate-950 sm:justify-start sm:text-2xl">
                <Server size={18} className="text-blue-600 shrink-0" />
                <span>{item.value}</span>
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
