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
  const cmsItems = Array.isArray(cms.items) ? cms.items.filter(item => item && item.isActive !== false) : []

  const defaultDetailedServices = [
    {
      id: "web-engineering",
      title: lang === "hi" ? "कस्टम वेब व पोर्टल इंजीनियरिंग" : "Custom Web & Portal Engineering",
      badge: lang === "hi" ? "वेब डेवलपमेंट" : "Web Engineering",
      desc: lang === "hi"
        ? "React और Next.js आधारित आधुनिक, रिस्पॉन्सिव वेब एप्लिकेशन, सर्विस पोर्टल और पब्लिक-फेसिंग प्लेटफॉर्म।"
        : "Modern, responsive web applications, public portals, and modular frontend architectures built with React and Next.js.",
      deliverables: [
        lang === "hi" ? "100% रिस्पॉन्सिव व मॉड्यूलर UI कंपोनेंट्स" : "Responsive & Modular UI Component Architecture",
        lang === "hi" ? "बहुभाषी (Multilingual) व डायनामिक पेज सपोर्ट" : "Multilingual Support & Clean App Routing",
        lang === "hi" ? "डायनामिक इन्क्वायरी व कस्टम फॉर्म हैंडलिंग" : "Dynamic Lead & Service Inquiry Forms",
        lang === "hi" ? "टेक्निकल SEO, मेटाडेटा व स्ट्रक्चर्ड स्कीमा" : "Technical SEO, Metadata & Clean Semantic Markup",
        lang === "hi" ? "SSL सुरक्षा व प्रोडक्शन क्लाउड डिप्लॉयमेंट" : "SSL Security & Cloud Production Deployment",
        lang === "hi" ? "पूर्ण सोर्स कोड और रिपॉजिटरी हैंडओवर" : "Full Source Code & Repository Handover"
      ]
    },
    {
      id: "crm-erp",
      title: lang === "hi" ? "एंटरप्राइज CRM, ERP व इंटरनल सॉफ्टवेयर" : "Enterprise CRM, ERP & Internal Software",
      badge: lang === "hi" ? "मल्टीपल मॉड्यूल्स" : "Multi-Module Systems",
      desc: lang === "hi"
        ? "विभिन्न विभागों (IT, HR, Sales, Management) के लिए रोल-बेस्ड डैशबोर्ड, टास्क ट्रैकिंग और कस्टम बिजनेस सॉफ्टवेयर।"
        : "Custom multi-module software platforms featuring role-based dashboards, department workflows, lead tracking, and audit logs.",
      deliverables: [
        lang === "hi" ? "रोल-बेस्ड एक्सेस कंट्रोल (RBAC) और सुरक्षित लॉगिन" : "Role-Based Access Control (RBAC) & Auth Security",
        lang === "hi" ? "डायनामिक मॉड्यूल कैटलॉग और परमिशन ट्री" : "Dynamic Module Catalog & Permission Trees",
        lang === "hi" ? "टास्क, प्रोजेक्ट, स्प्रिंट व बग ट्रैकिंग वर्कस्पेस" : "Project, Sprint, Task & Bug Tracking Modules",
        lang === "hi" ? "एम्प्लॉई रिकॉर्ड्स व डिपार्टमेंट हायरार्की" : "Department Hierarchy & Employee Records",
        lang === "hi" ? "एक्टिविटी लॉग्स व डेटा वैलिडेशन" : "Comprehensive Audit Logs & Input Validation",
        lang === "hi" ? "कस्टम रिपोर्टिंग व एनालिटिक्स व्यूज" : "Operational Dashboards & Custom Analytics"
      ]
    },
    {
      id: "backend-apis",
      title: lang === "hi" ? "बैकएंड API, डेटाबेस व इंटीग्रेशन" : "Backend APIs, Databases & Integrations",
      badge: lang === "hi" ? "सर्वर व डेटा" : "APIs & Data",
      desc: lang === "hi"
        ? "सुरक्षित REST APIs, रिलेशनल डेटाबेस डिजाइन (MySQL/PostgreSQL/Prisma), वेबहुक और थर्ड-पार्टी प्लेटफॉर्म सिंक्रोनाइजेशन।"
        : "Scalable REST APIs, normalized relational database schemas, webhook pipelines, and third-party service integrations.",
      deliverables: [
        lang === "hi" ? "Node.js / Fastify आधारित स्केलेबल API सर्विसेज" : "Node.js / Fastify Backend API Architecture",
        lang === "hi" ? "MySQL / PostgreSQL व Prisma ORM मॉडलिंग" : "MySQL / PostgreSQL & Prisma ORM Modeling",
        lang === "hi" ? "Meta, WhatsApp व पेमेंट गेटवे वेबहुक सिंक" : "Meta, WhatsApp & Payment Gateway Integrations",
        lang === "hi" ? "JWT ऑथेंटिकेशन व सुरक्षित सेशन प्रबंधन" : "JWT Authentication & Secure Session Handling",
        lang === "hi" ? "स्ट्रक्चर्ड एरर हैंडलिंग व स्कीमा वैलिडेशन" : "Structured Error Handling & Schema Validation",
        lang === "hi" ? "API डॉक्यूमेंटेशन और डेटाबेस माइग्रेशन" : "API Specifications & Safe Database Migrations"
      ]
    },
    {
      id: "cloud-qa",
      title: lang === "hi" ? "क्लाउड डिप्लॉयमेंट, QA व टेक्निकल सपोर्ट" : "Cloud Deployment, QA & Ongoing IT Support",
      badge: lang === "hi" ? "अन्य IT सर्विसेज" : "Other IT Services",
      desc: lang === "hi"
        ? "मौजूदा सिस्टम का अपग्रेड, कोड ऑडिट, QA टेस्टिंग, सर्वर मॉनिटरिंग और निरंतर IT मेंटेनेंस सेवाएं।"
        : "End-to-end cloud hosting configuration, automated/manual QA verification, code modernization, and ongoing technical support.",
      deliverables: [
        lang === "hi" ? "Vercel, Linux VPS व क्लाउड होस्टिंग सेटअप" : "Vercel, Linux VPS & Cloud Hosting Setup",
        lang === "hi" ? "CI/CD पाइपलाइन व एनवायरनमेंट कॉन्फ़िगरेशन" : "CI/CD Workflows & Environment Management",
        lang === "hi" ? "फंक्शनल QA टेस्टिंग व बग रेजोल्यूशन" : "Functional QA Testing & Defect Resolution",
        lang === "hi" ? "लिगेसी कोडबेस रीफैक्टरिंग व स्पीड सुधार" : "Legacy Code Refactoring & Performance Audits",
        lang === "hi" ? "बैकअप, मॉनिटरिंग व सुरक्षा पैचिंग" : "Backups, Monitoring & Security Hardening",
        lang === "hi" ? "डेडिकेटेड IT हेल्पडेस्क व मेंटेनेंस प्लान्स" : "Dedicated IT Maintenance & Technical Helpdesk"
      ]
    },
    {
      id: "mobile-automation",
      title: lang === "hi" ? "मोबाइल ऐप्स, CMS व ऑटोमेशन टूल्स" : "Mobile Apps, CMS & Workflow Automation",
      badge: lang === "hi" ? "एक्सटेंडेड IT" : "Extended IT Categories",
      desc: lang === "hi"
        ? "Android/iOS मोबाइल एप्लिकेशन, एडमिन-नियंत्रित CMS पोर्टल्स और इंटरनल बिजनेस ऑटोमेशन।"
        : "Cross-platform mobile experiences, database-backed content management panels, and automated internal notification pipelines.",
      deliverables: [
        lang === "hi" ? "क्रॉस-प्लेटफॉर्म मोबाइल ऐप आर्किटेक्चर" : "Cross-Platform Mobile App Development",
        lang === "hi" ? "डायनामिक एडमिन CMS व मीडिया मैनेजमेंट" : "Database-Backed Admin CMS & Media Uploads",
        lang === "hi" ? "ईमेल, WhatsApp व इंटरनल अलर्ट ऑटोमेशन" : "Automated Email, WhatsApp & Task Notifications",
        lang === "hi" ? "कस्टम कैटलॉग व पेमेंट वर्कफ़्लो" : "Custom Catalog & Checkout Workflows",
        lang === "hi" ? "इंस्टीट्यूशनल व EdTech ERP पोर्टल्स" : "Institutional & EdTech ERP Solutions",
        lang === "hi" ? "कस्टम टेक्निकल कंसल्टिंग व आर्किटेक्चर" : "Custom Technical Consulting & Architecture"
      ]
    }
  ]

  const itemsToRender = cmsItems.length > 0 ? cmsItems : defaultDetailedServices

  return (
    <div className="pt-32 pb-16">
      <section className="bg-gradient-to-b from-slate-50 via-white to-white py-14 border-b border-slate-200">
        <div className="container-custom text-center max-w-3xl mx-auto">
          <span className="section-tag">
            {cms.tag || (lang === "hi" ? "यह प्रोजेक्ट केवल IT सर्विसेज के लिए है" : "This project is provided for IT services only")}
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
        <div className="container-custom space-y-10 max-w-5xl">
          {itemsToRender.map((srv, idx) => {
            const titleText = typeof srv === 'string' ? srv : (srv.title || srv.name);
            const badge = typeof srv === 'object' ? srv.badge : '';
            const desc = typeof srv === 'object' ? srv.desc : '';
            const deliverables = typeof srv === 'object' && Array.isArray(srv.deliverables) ? srv.deliverables : [];

            return (
              <div
                key={srv?.id || idx}
                id={srv?.id || undefined}
                className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-xs hover:shadow-lg transition-all duration-300"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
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
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                      {lang === "hi" ? "शामिल टेक्निकल क्षमताएं:" : "Included Technical Deliverables:"}
                    </h3>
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
                    {lang === "hi" ? "केवल IT सर्विसेज • स्केलेबल व मेंटेनेबल कोड" : "IT Services Only • Clean Source Code & Technical Handover"}
                  </span>
                  <a
                    href="#contact"
                    className="btn btn-primary btn-sm rounded-xl font-semibold"
                  >
                    <span>{lang === "hi" ? "टेक्निकल प्रपोजल लें" : "Request Technical Scope"}</span>
                    <ArrowRight size={14} className="ml-1" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <LeadForm />
    </div>
  )
}
