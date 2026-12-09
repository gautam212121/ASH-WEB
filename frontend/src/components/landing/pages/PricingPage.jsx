'use client';
import { Check, Sparkles, Shield, Clock, HelpCircle, ArrowRight, MessageCircle } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { buildWhatsAppUrl } from "@/lib/data"
import LeadForm from "@/components/landing/LeadForm"

export default function PricingPage() {
  const { lang, t } = useLanguage()
  const pack = t.packages

  const comparisonFeatures = [
    {
      name: lang === "hi" ? "पेज की संख्या" : "Number of Pages",
      starter: "Up to 3 Pages",
      business: "Up to 6 Pages",
      enterprise: "12+ Pages / Full Store"
    },
    {
      name: lang === "hi" ? "मोबाइल रिस्पॉन्सिव UX" : "Mobile-First Fluid UX",
      starter: "✓ Included",
      business: "✓ Included",
      enterprise: "✓ Included"
    },
    {
      name: lang === "hi" ? "1-टैप WhatsApp फ्लोट बटन" : "1-Tap WhatsApp Lead Integration",
      starter: "✓ Included",
      business: "✓ Included",
      enterprise: "✓ Included"
    },
    {
      name: lang === "hi" ? "लीड इन्क्वायरी फॉर्म" : "Lead Inbound Capture Form",
      starter: "Basic Contact Form",
      business: "Advanced 4-Field CRM Form",
      enterprise: "Multi-Step Custom Workflow"
    },
    {
      name: lang === "hi" ? "गूगल मैप्स व लोकल SEO" : "Google Maps & Local SEO Schema",
      starter: "Basic Setup",
      business: "Full Schema + Search Console",
      enterprise: "Advanced Local Rank Strategy"
    },
    {
      name: lang === "hi" ? "ऑनलाइन पेमेंट गेटवे" : "Online Payment Gateway (UPI/Cards)",
      starter: "❌ Optional Add-on",
      business: "✓ Razorpay / PhonePe Ready",
      enterprise: "✓ Custom Multiple Gateways"
    },
    {
      name: lang === "hi" ? "डिलीवरी टाइमलाइन" : "Turnaround Timeline",
      starter: "3–5 Working Days",
      business: "5–7 Working Days",
      enterprise: "7–14 Working Days"
    },
    {
      name: lang === "hi" ? "फ्री पोस्ट-लॉन्च सपोर्ट" : "Post-Launch Technical Support",
      starter: "15 Days Support",
      business: "30 Days Dedicated Support",
      enterprise: "60 Days Priority Care"
    },
    {
      name: lang === "hi" ? "सोर्स कोड ओनरशिप" : "100% Full Source Code Ownership",
      starter: "✓ 100% Yours",
      business: "✓ 100% Yours",
      enterprise: "✓ 100% Yours"
    }
  ]

  return (
    <div className="pt-28 md:pt-36 pb-20">
      {/* Header */}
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

      {/* 3 Packages Cards */}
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
                  {lang === "hi" ? "सर्वाधिक लोकप्रिय" : "Most Popular Choice"}
                </div>
              )}

              <div>
                <span className={`text-xs font-semibold uppercase tracking-wider block ${item.popular ? "text-blue-400" : "text-blue-600"}`}>
                  {item.tier}
                </span>
                <h3 className="text-2xl font-display font-bold mt-1">{item.name}</h3>
                
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-display font-black tracking-tight">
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
                  href={`#contact`}
                  className={`w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                    item.popular
                      ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  <span>{lang === "hi" ? "यह पैकेज चुनें" : "Select This Package"}</span>
                  <ArrowRight size={15} />
                </a>

                <p className={`text-center text-[11px] mt-2.5 ${item.popular ? "text-slate-400" : "text-slate-500"}`}>
                  {lang === "hi" ? "माइलस्टोन पेमेंट • नो हिडन चार्जेस" : "Milestone advance • Zero hidden charges"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Comparison Matrix Table */}
      <section className="container-custom mb-20 max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            {lang === "hi" ? "पैकेजों की पूरी तुलना" : "Side-by-Side Feature Comparison"}
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            {lang === "hi" ? "अपने बिजनेस की आवश्यकता के अनुसार सही प्लान चुनें" : "Compare deliverables transparently before booking your strategy session"}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-display font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-6">{lang === "hi" ? "सुविधाएं / डिलीवरेबल्स" : "Features & Deliverables"}</th>
                <th className="py-4 px-6 text-center">Starter (₹4,999)</th>
                <th className="py-4 px-6 text-center text-blue-600 bg-blue-50/50">Business (₹9,999)</th>
                <th className="py-4 px-6 text-center">Custom (₹14,999+)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {comparisonFeatures.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-6 font-semibold text-slate-900">{row.name}</td>
                  <td className="py-3.5 px-6 text-center">{row.starter}</td>
                  <td className="py-3.5 px-6 text-center font-semibold text-blue-700 bg-blue-50/30">{row.business}</td>
                  <td className="py-3.5 px-6 text-center">{row.enterprise}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Lead Form */}
      <LeadForm />
    </div>
  )
}

