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
      title: lang === "hi" ? "बिजनेस वेबसाइट व वेब पोर्टल" : "Business Websites & Web Portals",
      badge: lang === "hi" ? "वेबसाइट" : "Websites",
      desc: lang === "hi"
        ? "आपके बिजनेस के लिए तेज, साफ और मोबाइल पर आसानी से खुलने वाली वेबसाइट।"
        : "Fast, clean websites that look great on mobile phones, tablets, and computers.",
      deliverables: [
        lang === "hi" ? "100% मोबाइल-फ्रेंडली डिजाइन" : "Works smoothly on phones, tablets & laptops",
        lang === "hi" ? "आसान नेविगेशन और साफ लेआउट" : "Easy navigation and clear page layout",
        lang === "hi" ? "संपर्क और इन्क्वायरी फॉर्म" : "Simple contact & inquiry forms",
        lang === "hi" ? "गूगल के लिए बेसिक SEO सेटअप" : "Google-ready basic SEO setup",
        lang === "hi" ? "SSL सुरक्षा और लाइव होस्टिंग" : "SSL security & live hosting setup",
        lang === "hi" ? "वेबसाइट और कोड का पूरा हक" : "Full website and code ownership"
      ]
    },
    {
      id: "crm-erp",
      title: lang === "hi" ? "कस्टम CRM, ERP व ऑफिस सॉफ्टवेयर" : "Custom CRM, ERP & Office Software",
      badge: lang === "hi" ? "सॉफ्टवेयर" : "Software",
      desc: lang === "hi"
        ? "लीड्स, स्टाफ, टास्क, स्कूल/कॉलेज और ऑफिस के काम को एक जगह संभालने वाला आसान सॉफ्टवेयर।"
        : "Simple software to manage leads, tasks, staff records, schools, or daily office work in one place.",
      deliverables: [
        lang === "hi" ? "सुरक्षित लॉगिन और स्टाफ परमिशन" : "Safe login with separate team permissions",
        lang === "hi" ? "लीड्स, टास्क और प्रोजेक्ट ट्रैकिंग" : "Track leads, tasks, and projects easily",
        lang === "hi" ? "कर्मचारी रिकॉर्ड व विभाग प्रबंधन" : "Staff records & department management",
        lang === "hi" ? "आसान डैशबोर्ड व रिपोर्ट्स" : "Clear dashboards and daily reports",
        lang === "hi" ? "डेटा बदलने के लिए एडमिन पैनल" : "Easy admin panel to update content",
        lang === "hi" ? "लॉन्च से पहले पूरी जांच" : "Complete testing before going live"
      ]
    },
    {
      id: "mobile-ecommerce",
      title: lang === "hi" ? "मोबाइल ऐप्स व ऑनलाइन स्टोर" : "Mobile Apps & Online Stores",
      badge: lang === "hi" ? "ऐप्स व शॉपिंग" : "Apps & Stores",
      desc: lang === "hi"
        ? "Android/iOS मोबाइल ऐप और आसान UPI पेमेंट वाले ऑनलाइन स्टोर।"
        : "Android and iOS mobile apps plus online stores with easy UPI and card payments.",
      deliverables: [
        lang === "hi" ? "Android व iOS मोबाइल ऐप्स" : "Android & iOS mobile app builds",
        lang === "hi" ? "प्रोडक्ट कैटलॉग और ऑर्डर सिस्टम" : "Product catalog and simple order flow",
        lang === "hi" ? "UPI, कार्ड व ऑनलाइन पेमेंट" : "UPI, card & online payment setup",
        lang === "hi" ? "WhatsApp व ऑटो नोटिफिकेशन" : "WhatsApp alerts & customer updates",
        lang === "hi" ? "आसान स्टॉक व ऑर्डर कंट्रोल" : "Easy stock and order management",
        lang === "hi" ? "ऐप स्टोर पब्लिशिंग में मदद" : "Help with publishing and updates"
      ]
    },
    {
      id: "cloud-support",
      title: lang === "hi" ? "क्लाउड होस्टिंग, अपग्रेड व टेक सपोर्ट" : "Cloud Hosting, Upgrades & Tech Support",
      badge: lang === "hi" ? "सपोर्ट व केयर" : "Support & Care",
      desc: lang === "hi"
        ? "पुरानी वेबसाइट को तेज बनाना, बग ठीक करना, डेटाबेस बैकअप और नियमित टेक सपोर्ट।"
        : "Speed up old websites, fix bugs, keep backups safe, and get friendly technical support anytime.",
      deliverables: [
        lang === "hi" ? "क्लाउड व सर्वर होस्टिंग सेटअप" : "Cloud hosting and server setup",
        lang === "hi" ? "पुरानी वेबसाइट का अपडेट व सुधार" : "Redesign and speed up old websites",
        lang === "hi" ? "तुरंत बग फिक्स और टेस्टिंग" : "Quick bug fixes and careful testing",
        lang === "hi" ? "सुरक्षित डेटाबेस बैकअप" : "Safe database backups and updates",
        lang === "hi" ? "WhatsApp व कॉल पर सीधी मदद" : "Direct help on WhatsApp and phone",
        lang === "hi" ? "नए फीचर्स जोड़ने की सुविधा" : "Add new features whenever needed"
      ]
    }
  ]

  const itemsToRender = cmsItems.length > 0 ? cmsItems : defaultDetailedServices

  return (
    <div className="pt-28 pb-8">
      <section className="bg-gradient-to-b from-slate-50 via-white to-white py-8 border-b border-slate-200">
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
              <span>{lang === "hi" ? "प्रोजेक्ट शुरू करें" : "Start Your Project"}</span>
              <ArrowRight size={16} className="ml-1" />
            </a>
            <a
              href={buildWhatsAppUrl(lang, '', siteHeader.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-md rounded-xl"
            >
              <span>{lang === "hi" ? "WhatsApp पर बात करें" : "Chat on WhatsApp"}</span>
            </a>
          </div>
        </div>
      </section>

      <section className="py-8">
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
                className="corner-card bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-xs hover:shadow-lg hover:border-blue-300 transition-all duration-300"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      Service 0{idx + 1}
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
                      {lang === "hi" ? "इसमें क्या शामिल है:" : "What You Get:"}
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
                    {lang === "hi" ? "आसान सेटअप • पूरा सपोर्ट" : "Simple Setup • Full Support & Ownership"}
                  </span>
                  <a
                    href="#contact"
                    className="btn btn-primary btn-sm rounded-xl font-semibold"
                  >
                    <span>{lang === "hi" ? "इस बारे में पूछें" : "Ask About This Service"}</span>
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
