'use client';
import { ShieldCheck, Lock, FileText, ArrowLeft } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import Link from "next/link";

export default function PrivacyPolicyPage() {
  const { lang } = useLanguage()

  return (
    <div className="pt-28 md:pt-36 pb-20">
      <div className="container-custom max-w-4xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 mb-8"
        >
          <ArrowLeft size={16} />
          <span>{lang === "hi" ? "होमपेज पर वापस जाएं" : "Back to Home"}</span>
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShieldCheck size={22} />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-blue-600">Legal Transparency</span>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
                {lang === "hi" ? "गोपनीयता नीति (Privacy Policy)" : "Privacy Policy"}
              </h1>
            </div>
          </div>

          <p className="text-xs text-slate-400 mb-8">
            Last Updated: November 2026 • Governing Laws: Information Technology Act, 2000 (India)
          </p>

          <div className="space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                1. Overview & Commitment to Privacy
              </h2>
              <p>
                At ASHWeb Technologies (&ldquo;ASHWeb&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;), we respect your privacy and are committed to protecting personal and commercial data provided to us through our website, WhatsApp inquiries, and consultation intake forms. This Privacy Policy outlines our transparent data handling principles.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                2. Information We Collect
              </h2>
              <p>
                When you submit an inquiry or schedule a strategy consultation with our agency, we collect minimal parameters required to evaluate your requirements:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-600">
                <li>Your Full Name and Company/Brand Title</li>
                <li>Direct Phone / WhatsApp Contact Number</li>
                <li>Business Type, Industry, and Technical Website Requirements</li>
                <li>Standard non-identifying telemetry (browser type, referral source) used solely for performance monitoring</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                3. Purpose of Processing
              </h2>
              <p>
                We use the information collected exclusively to:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-600">
                <li>Conduct complimentary competitive digital audits and provide accurate project proposals.</li>
                <li>Communicate milestone deliverables, design previews, and technical handovers.</li>
                <li>Fulfill customer support agreements and maintenance tickets.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                4. Zero Data Selling or Third-Party Sharing
              </h2>
              <p>
                We maintain an absolute zero-tolerance policy towards unsolicited spam or commercial data monetization. We do not sell, rent, lease, or barter client contact lists, business metrics, or database credentials to third-party telemarketers or advertisers under any circumstances.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                5. Source Code & Intellectual Property Ownership
              </h2>
              <p>
                Upon final milestone settlement, 100% of the developed website source code, design assets, and content belong entirely to the client. ASHWeb asserts zero proprietary lock-in or recurring source code licensing claims.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                6. Security & Contact Information
              </h2>
              <p>
                All project credentials (hosting logins, domain records, API tokens) shared during development are stored in encrypted vaults and purged upon project handover. For privacy queries, email us at <span className="font-semibold text-blue-600">contact@ashwebsite.com</span>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

