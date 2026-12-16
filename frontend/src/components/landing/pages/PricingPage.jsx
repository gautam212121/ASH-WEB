'use client';
import { Check, Sparkles, Clock, ArrowRight } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import LeadForm from "@/components/landing/LeadForm"

export default function PricingPage() {
  const { lang, t } = useLanguage()
  const pack = t.packages

  const comparisonFeatures = [
    {
      name: lang === "hi" ? "मुख्य तकनीकी दायरा" : "Primary Technical Scope",
      col1: "Responsive Web & Portals",
      col2: "Full-Stack Software / CRM / ERP",
      col3: "Cloud, QA, Upgrades & Support"
    },
    {
      name: lang === "hi" ? "फ्रंटएंड व UI आर्किटेक्चर" : "Frontend & UI Architecture",
      col1: "Next.js / React",
      col2: "Multi-Role Dashboards",
      col3: "UI Audits & Modernization"
    },
    {
      name: lang === "hi" ? "बैकएंड API व डेटाबेस" : "Backend APIs & Database",
      col1: "Optional Form / CMS API",
      col2: "Full REST API + SQL / Prisma",
      col3: "Query Tuning & Optimization"
    },
    {
      name: lang === "hi" ? "रोल-बेस्ड एक्सेस (RBAC)" : "Role-Based Access Control",
      col1: "Basic Admin Auth",
      col2: "Granular Department RBAC",
      col3: "Security & Permission Audits"
    },
    {
      name: lang === "hi" ? "इंटीग्रेशन व वेबहुक" : "Third-Party Integrations",
      col1: "Forms & WhatsApp Links",
      col2: "APIs, Webhooks & Gateways",
      col3: "Connector Maintenance"
    },
    {
      name: lang === "hi" ? "डिलीवरी मॉडल" : "Delivery Structure",
      col1: "Project Milestone",
      col2: "Iterative Sprint Milestones",
      col3: "Ongoing Retainer / Ticketed"
    },
    {
      name: lang === "hi" ? "सोर्स कोड ओनरशिप" : "Source Code & Repo Access",
      col1: "Full Handover",
      col2: "Full Handover",
      col3: "Client-Owned Repository"
    }
  ]

  return (
    <div className="pt-28 md:pt-36 pb-20">
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
          <Sparkles size={15} className="text-blue-600" />
          <span>{pack.tag}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
          {pack.title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
            {pack.titleHighlight}
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          {pack.subtitle}
        </p>
      </section>

      <section className="container-custom mb-20">
        <div className="grid md:grid-cols-3 gap-8 items-stretch">
          {pack.items.map((item, idx) => (
            <div
              key={idx}
              className={`relative rounded-3xl p-7 flex flex-col justify-between transition-all duration-300 ${
                item.popular
                  ? "bg-slate-900 text-white shadow-2xl shadow-blue-900/30 ring-2 ring-blue-500 scale-102 lg:-translate-y-2"
                  : "bg-white text-slate-900 border border-slate-200 shadow-sm hover:shadow-xl"
              }`}
            >
              {item.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold uppercase tracking-wider px-4 py-1 rounded-full shadow-md">
                  {pack.popularBadge || (lang === "hi" ? "सर्वाधिक उपयुक्त" : "Most Requested")}
                </div>
              )}

              <div>
                <span className={`text-xs font-semibold uppercase tracking-wider block ${item.popular ? "text-blue-400" : "text-blue-600"}`}>
                  {item.tier}
                </span>
                <h3 className="text-2xl font-display font-bold mt-1">{item.name}</h3>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-display font-black tracking-tight">
                    {item.price}
                  </span>
                  <span className={`text-xs font-medium ${item.popular ? "text-slate-400" : "text-slate-500"}`}>
                    {item.suffix}
                  </span>
                </div>

                <div className={`mt-3 inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg ${
                  item.popular ? "bg-slate-800 text-blue-300" : "bg-blue-50 text-blue-700"
                }`}>
                  <Clock size={13} />
                  <span>{item.deliveryTime}</span>
                </div>

                <p className={`mt-4 text-xs sm:text-sm leading-relaxed ${item.popular ? "text-slate-300" : "text-slate-600"}`}>
                  {item.suitable}
                </p>

                <div className="mt-6 pt-6 border-t border-slate-200/20 space-y-3">
                  {item.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5 text-xs sm:text-sm">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        item.popular ? "bg-blue-500 text-white" : "bg-blue-100 text-blue-600"
                      }`}>
                        <Check size={11} strokeWidth={3} />
                      </div>
                      <span className={item.popular ? "text-slate-200" : "text-slate-700"}>
                        {feat}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200/20">
                <a
                  href="#contact"
                  className={`w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                    item.popular
                      ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  <span>{pack.ctaPrefix ? `${pack.ctaPrefix} ${item.name}` : item.name}</span>
                  <ArrowRight size={15} />
                </a>

                <p className={`text-center text-[11px] mt-2.5 ${item.popular ? "text-slate-400" : "text-slate-500"}`}>
                  {lang === "hi" ? "स्पष्ट स्कोप • केवल IT सर्विसेज" : "Clear Technical Scope • IT Services Only"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-custom mb-20 max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            {lang === "hi" ? "IT सर्विस मॉडल्स की तुलना" : "Side-by-Side IT Scope Comparison"}
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            {lang === "hi" ? "अपनी टेक्निकल आवश्यकता के अनुसार सही डिलीवरी मॉडल चुनें" : "Compare technical deliverables across our IT service engagement models"}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-display font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-6">{lang === "hi" ? "टेक्निकल क्षमता" : "Technical Capability"}</th>
                <th className="py-4 px-6 text-center">{pack.items[0]?.name}</th>
                <th className="py-4 px-6 text-center text-blue-600 bg-blue-50/50">{pack.items[1]?.name}</th>
                <th className="py-4 px-6 text-center">{pack.items[2]?.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {comparisonFeatures.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-6 font-semibold text-slate-900">{row.name}</td>
                  <td className="py-3.5 px-6 text-center">{row.col1}</td>
                  <td className="py-3.5 px-6 text-center font-semibold text-blue-700 bg-blue-50/30">{row.col2}</td>
                  <td className="py-3.5 px-6 text-center">{row.col3}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <LeadForm />
    </div>
  )
}
