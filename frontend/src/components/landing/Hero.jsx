'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Eye,
  Layers,
  MessageCircle,
  Server,
  Sparkles,
  X
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useSiteContent } from '@/context/SiteContentContext';
import { CONTACT, buildWhatsAppUrl } from '@/lib/data';
import { resolveMediaUrl } from '@/lib/api';
import LeadForm from '@/components/landing/LeadForm';

export default function Hero() {
  const { lang, t } = useLanguage();
  const siteContent = useSiteContent();
  const h = t.hero;
  const heroConfig = siteContent?.hero || {};
  const activeWhatsapp = siteContent?.header?.whatsapp || CONTACT.whatsapp;
  const visualRef = useRef(null);

  const configuredSlides = Array.isArray(heroConfig.slides)
    ? heroConfig.slides.filter(s => s && s.isActive !== false && (s.imageUrl || s.mediaId || s.title))
    : [];

  const slides = configuredSlides.length > 0
    ? configuredSlides
    : (heroConfig.imageUrl && heroConfig.imageUrl !== '/hero-devices.png'
      ? [{
          id: 'hero-primary',
          imageUrl: heroConfig.imageUrl,
          title: heroConfig.demoTitle || h.panelMainTitle,
          badge: heroConfig.demoBadge || h.panelBadge,
          description: heroConfig.demoDescription || h.panelMainSub,
          projectType: heroConfig.demoProjectType || '',
          techTags: ['Next.js', 'React', 'Node.js', 'SQL / Prisma']
        }]
      : []);

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  const safeIndex = slides.length > 0 ? activeSlideIndex % slides.length : 0;
  const currentSlide = slides[safeIndex] || null;

  useEffect(() => {
    if (slides.length <= 1 || paused || demoModalOpen) return undefined;
    const timer = setInterval(() => {
      setActiveSlideIndex(prev => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length, paused, demoModalOpen]);

  const tag = heroConfig.tag || h.tag;
  const titleLine1 = heroConfig.titleLine1 || h.titleLine1;
  const titleHighlight = heroConfig.titleHighlight || h.titleHighlight;
  const titleLine2 = heroConfig.titleLine2 || h.titleLine2;
  const valuePill = heroConfig.valuePill || h.valuePill;
  const subtitle = heroConfig.subtitle || h.subtitle;
  const primaryCta = heroConfig.primaryCta || h.primaryCta;
  const secondaryCta = heroConfig.secondaryCta || h.secondaryCta;
  const whatsappCta = heroConfig.whatsappCta || h.whatsappCta;
  const supportingText = heroConfig.supportingText || h.supportingText;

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

  function prevSlide(e) {
    e?.stopPropagation();
    if (slides.length <= 1) return;
    setActiveSlideIndex(prev => (prev - 1 + slides.length) % slides.length);
  }

  function nextSlide(e) {
    e?.stopPropagation();
    if (slides.length <= 1) return;
    setActiveSlideIndex(prev => (prev + 1) % slides.length);
  }

  const activeSlideImage = currentSlide?.imageUrl ? resolveMediaUrl(currentSlide.imageUrl) : '';
  const modalRequirement = currentSlide?.projectType || currentSlide?.title || '';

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
              <span>{tag}</span>
            </div>

            <h1 className="hero-reveal hero-reveal-delay-1 mt-6 max-w-xl text-[2.6rem] font-extrabold leading-[1.07] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-[3.75rem]">
              {titleLine1}
              <br />
              <span className="hero-gradient-text">{titleHighlight}</span>
              <br />
              {titleLine2}
            </h1>

            <p className="hero-reveal hero-reveal-delay-2 mt-6 max-w-xl text-base font-semibold leading-snug tracking-tight text-slate-800 sm:text-lg">
              {valuePill}
            </p>
            <p className="hero-reveal hero-reveal-delay-2 mt-3.5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              {subtitle}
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
              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="btn btn-primary btn-lg group rounded-xl shadow-xl shadow-blue-700/20 cursor-pointer"
              >
                <span>{primaryCta}</span>
                <ArrowRight size={17} className="ml-1.5 transition-transform group-hover:translate-x-1" />
              </button>
              <a href="#portfolio" className="btn btn-secondary btn-lg rounded-xl">
                {secondaryCta}
                <ChevronRight size={17} className="ml-1 text-blue-600" />
              </a>
              <a
                href={buildWhatsAppUrl(lang, '', activeWhatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg rounded-xl shadow-lg shadow-emerald-500/20"
              >
                <MessageCircle size={17} className="mr-1.5" />
                {whatsappCta}
              </a>
            </div>
            <p className="mt-4 text-xs font-medium text-slate-500">
              {supportingText}
            </p>
          </div>

          {/* Right Column: Dynamic Multi-Image Demo Carousel OR Interactive Overview */}
          {slides.length > 0 && currentSlide ? (
            <div
              ref={visualRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={() => { resetPointer(); setPaused(false); }}
              onPointerEnter={() => setPaused(true)}
              className="hero-dashboard relative mx-auto w-full max-w-[640px]"
            >
              <div className="hero-dashboard-glow" />
              <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 shadow-[0_30px_90px_rgba(30,64,175,0.18)] backdrop-blur-xl">
                {/* Showcase Header Bar */}
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 bg-slate-50/70">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-600 shrink-0" />
                    <span className="truncate text-xs font-bold tracking-tight text-slate-800">
                      {currentSlide.title || h.panelTitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {slides.length > 1 && (
                      <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {safeIndex + 1} / {slides.length}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      <Sparkles size={10} />
                      {currentSlide.badge || (lang === 'hi' ? 'लाइव डेमो' : 'Live Demo')}
                    </span>
                  </div>
                </div>

                {/* Main Slide Image Stage */}
                <div
                  onClick={() => setDemoModalOpen(true)}
                  className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden bg-slate-900 group"
                >
                  {activeSlideImage ? (
                    <img
                      src={activeSlideImage}
                      alt={currentSlide.title || 'Project demo preview'}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 p-6 text-center text-white">
                      <Layers size={36} className="mb-3 text-cyan-300" />
                      <div className="text-lg font-bold">{currentSlide.title || h.panelMainTitle}</div>
                      {currentSlide.description && (
                        <p className="mt-2 max-w-md text-xs text-blue-100">{currentSlide.description}</p>
                      )}
                    </div>
                  )}

                  {/* Clickable Overlay Prompt */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent p-4 flex items-end justify-between gap-3">
                    <div className="min-w-0 text-white">
                      {currentSlide.projectType && (
                        <span className="inline-block rounded-md bg-blue-600/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider mb-1">
                          {currentSlide.projectType}
                        </span>
                      )}
                      <div className="truncate text-sm font-bold">{currentSlide.title || h.panelMainTitle}</div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-900 shadow-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Eye size={13} />
                      <span>{lang === 'hi' ? 'डेमो & फॉर्म खोलें' : 'View Demo & Contact'}</span>
                    </span>
                  </div>

                  {slides.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={prevSlide}
                        aria-label="Previous demo image"
                        className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-lg hover:bg-white cursor-pointer"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={nextSlide}
                        aria-label="Next demo image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-lg hover:bg-white cursor-pointer"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </>
                  )}
                </div>

                {/* Slide Content + Thumbnail Strip */}
                <div className="p-4 sm:p-5 space-y-3 bg-white">
                  {currentSlide.description && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {currentSlide.description}
                    </p>
                  )}

                  {Array.isArray(currentSlide.techTags) && currentSlide.techTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {currentSlide.techTags.map((tagItem, idx) => (
                        <span
                          key={`${tagItem}-${idx}`}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-700"
                        >
                          {tagItem}
                        </span>
                      ))}
                    </div>
                  )}

                  {slides.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-0.5">
                      {slides.map((slide, idx) => {
                        const thumbUrl = slide.imageUrl ? resolveMediaUrl(slide.imageUrl) : '';
                        const activeThumb = idx === safeIndex;
                        return (
                          <button
                            key={slide.id || idx}
                            type="button"
                            onClick={() => setActiveSlideIndex(idx)}
                            className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                              activeThumb
                                ? 'border-blue-600 ring-2 ring-blue-500/20'
                                : 'border-slate-200 opacity-70 hover:opacity-100'
                            }`}
                          >
                            {thumbUrl ? (
                              <img src={thumbUrl} alt={slide.title || `Slide ${idx + 1}`} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-slate-100 text-[10px] font-bold text-slate-600 px-1 truncate">
                                {slide.title || `Slide ${idx + 1}`}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setDemoModalOpen(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-800 cursor-pointer"
                    >
                      <Eye size={14} />
                      <span>{currentSlide.ctaLabel || (lang === 'hi' ? 'पूरा डेमो देखें & संपर्क करें' : 'Open Demo & Contact Form')}</span>
                    </button>
                    {currentSlide.demoUrl && (
                      <a
                        href={currentSlide.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-blue-600"
                      >
                        <span>{lang === 'hi' ? 'लाइव लिंक' : 'Live Preview'}</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              ref={visualRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={resetPointer}
              className="hero-dashboard relative mx-auto min-h-[420px] w-full max-w-[620px] sm:min-h-[500px]"
            >
              <div className="hero-dashboard-glow" />
              <div
                onClick={() => setDemoModalOpen(true)}
                className="hero-dashboard-window absolute left-[7%] top-[12%] w-[86%] cursor-pointer overflow-hidden rounded-2xl border border-white/80 bg-white/95 shadow-[0_30px_90px_rgba(30,64,175,0.2)] backdrop-blur-xl transition-transform hover:scale-[1.01]"
              >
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
          )}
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

      {/* Live Demo Preview & Instant Contact Form Modal */}
      {demoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto"
          onClick={() => setDemoModalOpen(false)}
        >
          <div
            className="relative my-auto w-full max-w-5xl rounded-3xl border border-slate-200 bg-slate-50 shadow-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                  <Sparkles size={15} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {currentSlide?.title || titleHighlight}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {lang === 'hi' ? 'प्रोजेक्ट डेमो देखें और तुरंत इन्क्वायरी भेजें' : 'Interactive Demo Preview & Instant Consultation Form'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                aria-label="Close modal"
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid lg:grid-cols-12 gap-5 p-4 sm:p-6 max-h-[85vh] overflow-y-auto">
              {/* Left: Demo Preview */}
              <div className="lg:col-span-6 space-y-4">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {activeSlideImage ? (
                    <img
                      src={activeSlideImage}
                      alt={currentSlide?.title || 'Hero Demo'}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  ) : (
                    <div className="aspect-[16/10] w-full bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 p-6 flex flex-col justify-center text-white">
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                        {h.panelMainLabel}
                      </span>
                      <div className="mt-2 text-2xl font-extrabold">{titleHighlight}</div>
                      <p className="mt-2 text-xs text-blue-100 leading-relaxed">{subtitle}</p>
                    </div>
                  )}
                  <div className="p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                        {currentSlide?.badge || h.panelBadge}
                      </span>
                      {currentSlide?.demoUrl && (
                        <a
                          href={currentSlide.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                        >
                          <span>{lang === 'hi' ? 'लाइव डेमो खोलें' : 'Open Live Demo'}</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                    <h4 className="text-base font-bold text-slate-900">
                      {currentSlide?.title || h.panelMainTitle}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {currentSlide?.description || subtitle}
                    </p>
                    {Array.isArray(currentSlide?.techTags) && currentSlide.techTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {currentSlide.techTags.map((tg, i) => (
                          <span key={i} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                            {tg}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {slides.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {slides.map((slide, idx) => {
                      const thumbUrl = slide.imageUrl ? resolveMediaUrl(slide.imageUrl) : '';
                      return (
                        <button
                          key={slide.id || idx}
                          type="button"
                          onClick={() => setActiveSlideIndex(idx)}
                          className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-xl border-2 cursor-pointer ${
                            idx === safeIndex ? 'border-blue-600 ring-2 ring-blue-500/20' : 'border-slate-200 opacity-75 hover:opacity-100'
                          }`}
                        >
                          {thumbUrl ? (
                            <img src={thumbUrl} alt={slide.title || `Demo ${idx + 1}`} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-white px-2 text-[10px] font-bold text-slate-700 truncate">
                              {slide.title || `Demo ${idx + 1}`}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Contact Form */}
              <div className="lg:col-span-6">
                <LeadForm
                  compactModal
                  initialRequirement={modalRequirement}
                  onSuccessClose={() => setDemoModalOpen(false)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
