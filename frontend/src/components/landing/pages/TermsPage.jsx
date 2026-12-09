'use client';
import { FileText, Shield, ArrowLeft } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import Link from "next/link";

export default function TermsPage() {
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
              <FileText size={22} />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-blue-600">Client Agreement</span>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
                {lang === "hi" ? "सेवा की शर्तें (Terms of Service)" : "Terms of Service"}
              </h1>
            </div>
          </div>

          <p className="text-xs text-slate-400 mb-8">
            Effective Date: November 2026 • Commercial Terms for Website Development & Digital Engineering
          </p>

          <div className="space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                1. Engagement Scope
              </h2>
              <p>
                By commissioning ASHWeb Technologies for website development, UI/UX design, or CRO engineering, you enter into a binding commercial contract governed by agreed project scopes, deliverables, timelines, and milestone structures.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                2. Delivery Timelines & Dependencies
              </h2>
              <p>
                Our standard delivery turnaround of 3 to 5 working days commences upon receipt of the agreed milestone advance, brand logo assets, and essential service text. Client delays in providing feedback or necessary third-party API credentials will adjust the target delivery schedule accordingly.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                3. Milestone Payments & Invoicing
              </h2>
              <p>
                Projects are executed on structured milestone billing: an agreed initial deposit to commence UI/UX architecture and frontend engineering, and the remaining final balance upon completion and client approval prior to live domain deployment.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                4. Client Revisions & Approvals
              </h2>
              <p>
                Each package includes defined rounds of design revisions (1 round for Starter, 2 for Business, custom for Enterprise). Revisions cover styling adjustments, layout alignment, typography, and text/image updates. Fundamental scope expansions after project sign-off are quoted as distinct feature modules.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                5. Complete Source Code Ownership
              </h2>
              <p>
                Upon final invoice clearance, 100% full, unencumbered intellectual property rights and complete source code repository files are formally transferred to the client. The client is free to host, modify, or migrate their website at any time without vendor restrictions.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                6. Post-Launch Technical Support
              </h2>
              <p>
                We include complimentary post-launch technical support (up to 30 days based on selected package) covering bug fixes, minor content tweaks, and speed checks. Ongoing server maintenance or external platform updates after this period may be maintained via our annual care packages.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

