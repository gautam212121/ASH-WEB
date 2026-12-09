'use client';
import { ShieldAlert, CheckCircle2, ArrowLeft, RefreshCw } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import Link from "next/link";

export default function RefundPolicyPage() {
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
              <RefreshCw size={22} />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-blue-600">Client Protection Guarantee</span>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
                {lang === "hi" ? "माइलस्टोन रिफंड व संतुष्टि नीति" : "Milestone-Based Refund & Satisfaction Policy"}
              </h1>
            </div>
          </div>

          <p className="text-xs text-slate-400 mb-8">
            Policy Guidelines • Designed to Protect Both Client Investments and Engineering Integrity
          </p>

          <div className="space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                1. Our Milestone Protection Philosophy
              </h2>
              <p>
                At ASHWeb, we prioritize trust and mutual clarity. Unlike traditional agencies that demand 100% upfront payment with opaque timelines, we operate strictly on verifiable milestones. You only clear the remaining balance once you have reviewed and approved your website prototype.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                2. Design Phase Satisfaction Guarantee
              </h2>
              <p>
                If, during the initial design mock-up presentation (Milestone 1), you are not satisfied with the creative direction, our team will conduct an exhaustive revision round to align with your expectations. If we are fundamentally unable to achieve mutual design agreement prior to code engineering, you may request cancellation, and your advance deposit will be partially refunded after deducting only baseline server configuration and third-party domain reservation fees incurred.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                3. Post-Approval & Deployment Milestone
              </h2>
              <p>
                Once you formally approve the design preview and authorize our engineers to initiate full code production, API integrations, and live domain deployment, the engineering hours are non-recoverable. Therefore, milestone payments cleared following approved deliverables are non-refundable.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                4. Third-Party Costs (Domains & Cloud Subscriptions)
              </h2>
              <p>
                Payments for custom domain registrations (.com, .in), premium SSL certificates, paid third-party plugins, and external cloud hosting platforms are registered under your name directly and are non-refundable per registry rules.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                5. Resolution & Claim Procedure
              </h2>
              <p>
                In the rare event of a service discrepancy, contact our senior client relations team at <span className="font-semibold text-blue-600">contact@ashwebsite.com</span> or message us directly on WhatsApp with your project reference ID. We guarantee a formal review within 2 business days.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

