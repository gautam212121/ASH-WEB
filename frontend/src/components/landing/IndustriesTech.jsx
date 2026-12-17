'use client';

import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import Reveal from './Reveal';

const TECH_GROUPS = {
  en: [
    {
      id: 'frontend',
      label: 'Frontend & Web',
      items: ['Next.js', 'React', 'Tailwind CSS', 'TypeScript', 'HTML5 / CSS3', 'Responsive UI']
    },
    {
      id: 'backend',
      label: 'Backend & APIs',
      items: ['Node.js', 'Fastify / Express', 'REST APIs', 'JWT & RBAC', 'Webhooks', 'Microservices']
    },
    {
      id: 'mobile',
      label: 'Mobile & Cross-Platform',
      items: ['Flutter', 'React Native', 'Android', 'iOS', 'Progressive Web Apps']
    },
    {
      id: 'data',
      label: 'Database & Cloud',
      items: ['MySQL', 'PostgreSQL', 'Prisma ORM', 'Vercel / Cloud', 'CI/CD', 'SSL & Security']
    }
  ],
  hi: [
    {
      id: 'frontend',
      label: 'फ्रंटएंड व वेब',
      items: ['Next.js', 'React', 'Tailwind CSS', 'TypeScript', 'HTML5 / CSS3', 'रिस्पॉन्सिव UI']
    },
    {
      id: 'backend',
      label: 'बैकएंड व API',
      items: ['Node.js', 'Fastify / Express', 'REST APIs', 'JWT व RBAC', 'वेबहुक्स', 'माइक्रोसर्विसेज']
    },
    {
      id: 'mobile',
      label: 'मोबाइल ऐप्स',
      items: ['Flutter', 'React Native', 'Android', 'iOS', 'प्रोग्रेसिव वेब ऐप्स']
    },
    {
      id: 'data',
      label: 'डेटाबेस व क्लाउड',
      items: ['MySQL', 'PostgreSQL', 'Prisma ORM', 'Vercel / क्लाउड', 'CI/CD', 'SSL सुरक्षा']
    }
  ]
};

const INDUSTRIES = {
  en: [
    { title: 'Enterprise & SaaS', desc: 'Custom CRM, ERP, employee portals, and role-based workflow systems.' },
    { title: 'Education & EdTech', desc: 'School/college ERPs, LMS portals, and student inquiry automation.' },
    { title: 'Healthcare & Clinics', desc: 'Appointment portals, pharmacy/clinic software, and patient records.' },
    { title: 'E-Commerce & Retail', desc: 'Storefronts, product catalogs, inventory flows, and UPI/payment APIs.' },
    { title: 'Finance & Operations', desc: 'Billing dashboards, audit logging, reporting modules, and analytics.' },
    { title: 'Custom IT & Integrations', desc: 'API connectors, Meta/WhatsApp sync, cloud setup, and ongoing QA.' }
  ],
  hi: [
    { title: 'एंटरप्राइज व SaaS', desc: 'कस्टम CRM, ERP, एम्प्लॉई पोर्टल और रोल-बेस्ड वर्कफ़्लो सिस्टम।' },
    { title: 'एजुकेशन व EdTech', desc: 'स्कूल/कॉलेज ERP, LMS पोर्टल और स्टूडेंट इन्क्वायरी ऑटोमेशन।' },
    { title: 'हेल्थकेयर व क्लिनिक', desc: 'अपॉइंटमेंट पोर्टल, फार्मेसी/क्लिनिक सॉफ्टवेयर और पेशेंट रिकॉर्ड्स।' },
    { title: 'ई-कॉमर्स व रिटेल', desc: 'ऑनलाइन स्टोर, प्रोडक्ट कैटलॉग, इन्वेंटरी और पेमेंट API इंटीग्रेशन।' },
    { title: 'फाइनेंस व ऑपरेशंस', desc: 'बिलिंग डैशबोर्ड, ऑडिट लॉग्स, रिपोर्टिंग और एनालिटिक्स मॉड्यूल्स।' },
    { title: 'कस्टम IT व इंटीग्रेशन', desc: 'API कनेक्टर्स, Meta/WhatsApp सिंक, क्लाउड और निरंतर QA सपोर्ट।' }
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
              {lang === 'hi' ? 'इंडस्ट्रीज व डोमेन' : 'Industries & Domains'}
            </span>
            <h2 className="section-title">
              {lang === 'hi' ? 'विभिन्न सेक्टर्स के लिए' : 'Software & IT Solutions Across'}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500">
                {lang === 'hi' ? 'कस्टम IT समाधान' : 'Multiple Sectors'}
              </span>
            </h2>
            <p className="section-subtitle mx-auto">
              {lang === 'hi'
                ? 'वेब एप्लिकेशन, मोबाइल ऐप्स, ERP/CRM और क्लाउड सिस्टम — हर डोमेन के अनुसार स्केलेबल आर्किटेक्चर।'
                : 'Engineered across web, mobile, enterprise software, and cloud integrations for diverse technical requirements.'}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {industries.map((item, idx) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-300"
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
                  {lang === 'hi' ? 'टेक्नोलॉजी स्टैक' : 'Technology Stack'}
                </span>
                <h3 className="mt-1 text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
                  {lang === 'hi' ? 'आधुनिक और विश्वसनीय टेक स्टैक' : 'Modern Engineering Stack'}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {techGroups.map(group => (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => setActiveTechTab(group.id)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      activeTechTab === group.id
                        ? 'bg-blue-700 text-white shadow-sm'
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
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-center text-xs sm:text-sm font-bold text-slate-800 hover:border-blue-400 hover:bg-blue-50/40 transition-colors"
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
