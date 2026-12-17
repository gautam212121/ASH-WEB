'use client';

import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import Reveal from './Reveal';

const TECH_GROUPS = {
  en: [
    {
      id: 'frontend',
      label: 'Websites',
      items: ['React & Next.js', 'Clean Mobile UI', 'Fast Loading', 'Easy Navigation', 'Custom Forms', 'SEO Friendly']
    },
    {
      id: 'backend',
      label: 'Software & APIs',
      items: ['Node.js', 'Secure Logins', 'Team Permissions', 'Payment APIs', 'WhatsApp Links', 'Admin Dashboards']
    },
    {
      id: 'mobile',
      label: 'Mobile Apps',
      items: ['Flutter', 'React Native', 'Android Apps', 'iOS Apps', 'Push Alerts']
    },
    {
      id: 'data',
      label: 'Hosting & Data',
      items: ['MySQL & PostgreSQL', 'Cloud Hosting', 'Daily Backups', 'SSL Security', 'Bug Fixes & Care']
    }
  ],
  hi: [
    {
      id: 'frontend',
      label: 'वेबसाइट',
      items: ['React व Next.js', 'साफ मोबाइल डिजाइन', 'तेज लोडिंग', 'आसान नेविगेशन', 'कस्टम फॉर्म', 'SEO फ्रेंडली']
    },
    {
      id: 'backend',
      label: 'सॉफ्टवेयर व API',
      items: ['Node.js', 'सुरक्षित लॉगिन', 'टीम एक्सेस', 'पेमेंट API', 'WhatsApp लिंक', 'एडमिन डैशबोर्ड']
    },
    {
      id: 'mobile',
      label: 'मोबाइल ऐप',
      items: ['Flutter', 'React Native', 'Android ऐप्स', 'iOS ऐप्स', 'नोटिफिकेशन']
    },
    {
      id: 'data',
      label: 'होस्टिंग व डेटा',
      items: ['MySQL व PostgreSQL', 'क्लाउड होस्टिंग', 'डेली बैकअप', 'SSL सुरक्षा', 'बग फिक्स व केयर']
    }
  ]
};

const INDUSTRIES = {
  en: [
    { title: 'Businesses & Offices', desc: 'Custom dashboards, CRM tools, and daily work software.' },
    { title: 'Schools & Coaching', desc: 'Admission portals, student records, and fee tracking.' },
    { title: 'Clinics & Healthcare', desc: 'Online booking, patient records, and clinic websites.' },
    { title: 'Shops & Online Stores', desc: 'Product catalogs, shopping carts, and easy UPI payments.' },
    { title: 'Billing & Accounts', desc: 'Simple invoicing, payment tracking, and clear reports.' },
    { title: 'Custom IT & Support', desc: 'API links, cloud hosting, updates, and tech help.' }
  ],
  hi: [
    { title: 'बिजनेस व ऑफिस', desc: 'कस्टम डैशबोर्ड, CRM और रोजमर्रा के काम का सॉफ्टवेयर।' },
    { title: 'स्कूल व कोचिंग', desc: 'एडमिशन पोर्टल, छात्र रिकॉर्ड और फीस ट्रैकिंग।' },
    { title: 'क्लिनिक व हेल्थकेयर', desc: 'ऑनलाइन बुकिंग, मरीज रिकॉर्ड और क्लिनिक वेबसाइट।' },
    { title: 'दुकान व ऑनलाइन स्टोर', desc: 'प्रोडक्ट कैटलॉग, शॉपिंग कार्ट और आसान UPI पेमेंट।' },
    { title: 'बिलिंग व हिसाब', desc: 'आसान इनवॉइस, पेमेंट ट्रैकिंग और साफ रिपोर्ट्स।' },
    { title: 'कस्टम IT व सपोर्ट', desc: 'API लिंक, क्लाउड होस्टिंग, अपडेट और टेक मदद।' }
  ]
};

export default function IndustriesTech() {
  const { lang } = useLanguage();
  const [activeTechTab, setActiveTechTab] = useState('frontend');

  const techGroups = TECH_GROUPS[lang] || TECH_GROUPS.en;
  const industries = INDUSTRIES[lang] || INDUSTRIES.en;
  const activeGroup = techGroups.find(g => g.id === activeTechTab) || techGroups[0];

  return (
    <section className="section bg-slate-50/80 border-t border-slate-200">
      <div className="container-custom space-y-16">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="section-tag">
              {lang === 'hi' ? 'किनके लिए बनाते हैं' : 'Who We Help'}
            </span>
            <h2 className="section-title">
              {lang === 'hi' ? 'हर तरह के काम के लिए' : 'Simple IT Solutions For'}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
                {lang === 'hi' ? 'आसान सॉफ्टवेयर' : 'Every Business'}
              </span>
            </h2>
            <p className="section-subtitle mx-auto">
              {lang === 'hi'
                ? 'वेबसाइट, मोबाइल ऐप, CRM/ERP और क्लाउड सपोर्ट — आपकी जरूरत के हिसाब से आसान समाधान।'
                : 'Whether you run a shop, clinic, school, or growing company, we build tools that make daily work easier.'}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {industries.map((item, idx) => (
              <div
                key={item.title}
                className="corner-card rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700 mb-2">
                  0{idx + 1}
                </div>
                <h3 className="font-display font-bold text-slate-900 text-lg">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  {lang === 'hi' ? 'हम क्या इस्तेमाल करते हैं' : 'Tools & Tech'}
                </span>
                <h3 className="mt-1 text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
                  {lang === 'hi' ? 'भरोसेमंद और आधुनिक टूल्स' : 'Reliable Tech We Build With'}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {techGroups.map(group => (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => setActiveTechTab(group.id)}
                    className={`btn-corner px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      activeTechTab === group.id
                        ? 'btn-corner-blue bg-blue-700 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {group.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {activeGroup.items.map(tech => (
                <div
                  key={tech}
                  className="corner-card rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-center text-xs sm:text-sm font-bold text-slate-800 hover:border-blue-400 transition-colors"
                >
                  {tech}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
