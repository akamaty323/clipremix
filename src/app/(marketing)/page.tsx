import { HeroSection } from "@/components/marketing/hero";
import { FeaturesSection } from "@/components/marketing/features";
import { HowItWorksSection } from "@/components/marketing/how-it-works";
import { PricingTable } from "@/components/marketing/pricing-table";
import { FAQSection } from "@/components/marketing/faq";
import { CTASection } from "@/components/marketing/cta";

export default function MarketingHomePage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />

      {/* Pricing section on landing page */}
      <section id="pricing" className="bg-slate-950 py-24 lg:py-32 border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold uppercase tracking-wider text-violet-400 mb-3">
              料金プラン
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-50 leading-tight">
              シンプルで透明な料金体系
            </h2>
            <p className="mt-4 text-lg text-slate-400">
              まず無料で始めて、必要になったらアップグレード。隠れた費用は一切なし。
            </p>
          </div>
          <PricingTable />
        </div>
      </section>

      <FAQSection />
      <CTASection />
    </>
  );
}
