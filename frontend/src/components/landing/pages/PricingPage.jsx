'use client';
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import LeadForm from "@/components/landing/LeadForm"

export default function PricingPage() {
  const { lang, t } = useLanguage()
  const pack = t.packages

  const comparisonFeatures = [
    {
      name: lang === "hi" ? "क्या बनता है" : "What We Build",
      col1: "Business Website / Portal",
      col2: "Custom CRM, ERP / Software",
      col3: "Hosting, Fixes & Updates"
    },
    {
      name: lang === "hi" ? "डिजाइन और स्क्रीन" : "Design & Screens",
      col1: "Mobile-Friendly Pages",
      col2: "Team & Admin Dashboards",
      col3: "Design Refresh & Cleanup"
    },
    {
      name: lang === "hi" ? "डेटा और बैकएंड" : "Data & Backend",
      col1: "Contact Form & CMS",
      col2: "Full Database & Login",
      col3: "Speed & Data Cleanup"
    },
    {
      name: lang === "hi" ? "यूज़र लॉगिन और रोल" : "User Logins & Roles",
      col1: "Simple Admin Login",
      col2: "Staff & Department Roles",
      col3: "Security & Access Checks"
    },
    {
      name: lang === "hi" ? "अन्य ऐप्स से जुड़ाव" : "Outside Connections",
      col1: "Forms & WhatsApp Links",
      col2: "Payments, Email & APIs",
      col3: "Keep Links Working"
    },
    {
      name: lang === "hi" ? "काम करने का तरीका" : "How We Work",
      col1: "Clear Fixed Steps",
      col2: "Step-by-Step Releases",
      col3: "Monthly Help / As Needed"
    },
    {
      name: lang === "hi" ? "कोड का अधिकार" : "Code Ownership",
      col1: "100% Yours",
      col2: "100% Yours",
      col3: "Your Own Account"
    }
  ]

  return (
    <div className="pt-32 md:pt-36 pb-8">
      <section className="container-custom text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs sm:text-sm font-semibold mb-4 shadow-2xs">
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
              className={`corner-card relative rounded-3xl p-7 flex flex-col justify-between transition-all duration-300 ${
                item.popular
                  ? "bg-slate-900 text-white shadow-2xl shadow-blue-900/30 ring-2 ring-blue-500"
                  : "bg-white text-slate-900 border border-slate-200 shadow-sm hover:shadow-lg hover:border-blue-300"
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

                <div className={`mt-3 inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-lg ${
                  item.popular ? "bg-slate-800 text-blue-300" : "bg-blue-50 text-blue-700"
                }`}>
                  <span>{item.deliveryTime}</span>
                </div>

                <p className={`mt-4 text-xs sm:text-sm leading-relaxed ${item.popular ? "text-slate-300" : "text-slate-600"}`}>
                  {item.suitable}
                </p>

                <div className="mt-6 pt-6 border-t border-slate-200/20 space-y-3">
                  {item.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5 text-xs sm:text-sm">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${item.popular ? "bg-blue-400" : "bg-blue-600"}`} />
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
                  className={`btn-corner btn-corner-blue w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                    item.popular
                      ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  <span>{pack.ctaPrefix ? `${pack.ctaPrefix} ${item.name}` : item.name}</span>
                  <ArrowRight size={15} />
                </a>

                <p className={`text-center text-[11px] mt-2.5 ${item.popular ? "text-slate-400" : "text-slate-500"}`}>
                  {lang === "hi" ? "साफ काम • केवल IT सर्विसेज" : "Clear Plan • Dedicated IT Services"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-custom mb-20 max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            {lang === "hi" ? "प्लान की आसान तुलना" : "Simple Plan Comparison"}
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            {lang === "hi" ? "अपनी जरूरत के हिसाब से सही प्लान चुनें" : "Compare what is included in each IT service plan"}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-display font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-6">{lang === "hi" ? "क्या मिलेगा" : "Included Feature"}</th>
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
