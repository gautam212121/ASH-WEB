'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronRight, Gauge, MessageCircle, TrendingUp } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/data';

const proofPoints = [
  { icon: '🔔', title: 'New Lead Received', detail: 'Rahul Sharma · Website Inquiry', tone: 'blue' },
  { icon: '📈', title: 'Conversion Rate', detail: '4.8%  ↑ 63%', tone: 'green' },
  { icon: '💬', title: 'WhatsApp Lead', detail: 'New message received', tone: 'violet' },
  { icon: '⚡', title: 'Website Speed', detail: '98 / 100', tone: 'amber' }
];

const stats = [
  { value: 150, suffix: '+', label: 'Websites Delivered' },
  { value: 98, suffix: '%', label: 'Client Satisfaction' },
  { value: 3, suffix: '–5', label: 'Day Launch Time' }
];

function useCountUp(target, duration = 1100) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    const started = performance.now();
    const update = (now) => {
      const progress = Math.min((now - started) / duration, 1);
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

function Stat({ stat }) {
  const value = useCountUp(stat.value);
  return (
    <div className="text-center sm:text-left">
      <div className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
        {value}{stat.suffix}
      </div>
      <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
        {stat.label}
      </div>
    </div>
  );
}

export default function Hero() {
  const { lang } = useLanguage();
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
        <div className="grid items-center gap-14 pb-16 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10 lg:pb-20">
          <div className="max-w-2xl">
            <div className="hero-reveal inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-2 text-xs font-bold text-blue-800 shadow-sm">
              <span className="text-sm">⭐</span>
              Trusted by Growing Indian Businesses
            </div>

            <h1 className="hero-reveal hero-reveal-delay-1 mt-6 max-w-xl text-[2.8rem] font-extrabold leading-[1.05] tracking-[-0.055em] text-slate-950 sm:text-5xl lg:text-[4.25rem]">
              More Visibility.
              <br />
              More Trust.
              <br />
              <span className="hero-gradient-text">More Leads.</span>
            </h1>

            <p className="hero-reveal hero-reveal-delay-2 mt-7 max-w-lg text-xl font-semibold leading-snug tracking-tight text-slate-800 sm:text-2xl">
              Turn Your Website Into
              <br />
              Your Best Salesperson.
            </p>
            <p className="hero-reveal hero-reveal-delay-2 mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              Custom business websites engineered to rank on Google, build credibility, and generate qualified enquiries automatically.
            </p>

            <div className="hero-reveal hero-reveal-delay-3 mt-6 grid max-w-lg grid-cols-1 gap-2.5 text-sm font-medium text-slate-700 sm:grid-cols-2">
              {['Delivered in 3–5 Days', 'Mobile-First Experience', 'SEO Ready Foundation', 'WhatsApp Lead Capture'].map((point) => (
                <div key={point} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check size={13} strokeWidth={3} />
                  </span>
                  {point}
                </div>
              ))}
            </div>

            <div className="hero-reveal hero-reveal-delay-3 mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#contact" className="btn btn-primary btn-lg group rounded-xl shadow-xl shadow-blue-700/20">
                Get Free Website Audit
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#portfolio" className="btn btn-secondary btn-lg rounded-xl">
                View Client Results
                <ChevronRight size={17} className="text-blue-600" />
              </a>
            </div>
            <p className="mt-4 text-xs font-medium text-slate-500">
              No long contracts <span className="mx-1.5 text-slate-300">•</span> Free consultation <span className="mx-1.5 text-slate-300">•</span> Fast delivery
            </p>
          </div>

          <div
            ref={visualRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetPointer}
            className="hero-dashboard relative mx-auto min-h-[420px] w-full max-w-[620px] sm:min-h-[500px]"
          >
            <div className="hero-dashboard-glow" />
            <div className="hero-dashboard-window absolute left-[7%] top-[12%] w-[86%] overflow-hidden rounded-2xl border border-white/80 bg-white/90 shadow-[0_30px_90px_rgba(30,64,175,0.2)] backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                  <span className="text-xs font-bold tracking-tight text-slate-800">ashweb / growth overview</span>
                </div>
                <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">Live data</span>
              </div>
              <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
                <div className="col-span-2 rounded-xl bg-slate-950 p-4 text-white sm:col-span-2">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Qualified enquiries</span>
                    <TrendingUp size={14} className="text-emerald-400" />
                  </div>
                  <div className="mt-3 text-3xl font-bold tracking-tight">1,284</div>
                  <div className="mt-1 text-[10px] font-semibold text-emerald-400">+28.4% this month</div>
                  <div className="mt-5 flex h-16 items-end gap-1">
                    {[28, 38, 31, 48, 42, 62, 54, 74, 67, 88, 78, 96].map((height, index) => (
                      <span key={index} className="flex-1 rounded-t bg-gradient-to-t from-blue-500 to-cyan-300 opacity-80" style={{ height: `${height}%` }} />
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <Gauge size={17} className="text-blue-600" />
                  <div className="mt-4 text-2xl font-bold text-slate-900">98</div>
                  <div className="text-[10px] font-semibold text-slate-500">Speed score</div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <MessageCircle size={17} className="text-emerald-600" />
                  <div className="mt-4 text-2xl font-bold text-slate-900">4.8%</div>
                  <div className="text-[10px] font-semibold text-slate-500">Conversion rate</div>
                </div>
                <div className="col-span-2 rounded-xl border border-slate-100 bg-white p-3 sm:col-span-1">
                  <div className="text-[10px] font-semibold text-slate-500">Top channel</div>
                  <div className="mt-3 text-sm font-bold text-slate-900">Google Search</div>
                  <div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className="h-full w-4/5 rounded-full bg-blue-600" /></div>
                  <div className="mt-1 text-[10px] text-slate-500">82% of enquiries</div>
                </div>
              </div>
            </div>

            {proofPoints.map((card, index) => (
              <div key={card.title} className={`hero-float-card hero-float-${index + 1} absolute z-10 rounded-xl border border-white/90 bg-white/95 p-3 shadow-[0_18px_45px_rgba(15,23,42,0.14)] backdrop-blur-md`}>
                <div className="flex items-start gap-2.5">
                  <span className={`hero-card-icon hero-card-icon-${card.tone} flex h-8 w-8 items-center justify-center rounded-lg text-base`}>{card.icon}</span>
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
          {stats.map((stat) => <Stat key={stat.label} stat={stat} />)}
        </div>
      </div>
    </section>
  );
}
