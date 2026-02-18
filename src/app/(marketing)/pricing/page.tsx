import type { Metadata } from "next";
import { PricingTable } from "@/components/marketing/pricing-table";
import { FAQSection } from "@/components/marketing/faq";
import { CTASection } from "@/components/marketing/cta";
import { Check } from "lucide-react";

export const metadata: Metadata = {
  title: "料金プラン - ClipRemix",
  description:
    "ClipRemixのシンプルで透明な料金体系。無料で始めて、必要になったらアップグレード。",
};

const guarantees = [
  "クレジットカード不要で開始",
  "いつでもキャンセル可能、理由不問",
  "14日間返金保証",
  "登録後すぐに利用開始",
];

export default function PricingPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-slate-950 pt-32 pb-20 lg:pt-40 lg:pb-24 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-violet-600/8 blur-[100px]" />
        </div>

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-violet-400 mb-4">
            料金プラン
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-50 leading-tight mb-4">
            シンプルで透明な料金体系
          </h1>
          <p className="text-lg text-slate-400 mb-10">
            まず無料で始めて、必要になったらアップグレード。
            <br className="hidden sm:block" />
            隠れた費用も、予期せぬ請求も一切なし。
          </p>

          {/* Guarantees */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {guarantees.map((g) => (
              <div key={g} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <span className="text-sm text-slate-400">{g}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing table */}
      <section className="bg-slate-950 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PricingTable showToggle={true} />
        </div>
      </section>

      {/* Feature comparison table */}
      <section className="bg-slate-900 py-20 lg:py-24 border-t border-slate-800">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-slate-50 mb-10 text-center">
            機能の詳細比較
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left py-4 pr-6 text-slate-400 font-medium w-1/2">機能</th>
                  <th className="text-center py-4 px-4 text-slate-300 font-semibold">無料</th>
                  <th className="text-center py-4 px-4 text-violet-400 font-semibold">Pro</th>
                  <th className="text-center py-4 px-4 text-slate-300 font-semibold">ビジネス</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {[
                  { feature: "月間動画数", free: "3", pro: "30", business: "無制限" },
                  { feature: "最大動画時間", free: "30分", pro: "2時間", business: "4時間" },
                  { feature: "1動画あたりのクリップ数", free: "3", pro: "10", business: "無制限" },
                  { feature: "アスペクト比", free: "2種 (9:16, 16:9)", pro: "4種 (全て)", business: "4種 (全て)" },
                  { feature: "字幕スタイル", free: "基本", pro: "全て", business: "全て" },
                  { feature: "スタイルプリセット", free: "1種 (デフォルト)", pro: "全て", business: "全て" },
                  { feature: "透かし", free: "あり", pro: "なし", business: "なし" },
                  { feature: "処理優先度", free: "標準", pro: "優先", business: "最高優先" },
                  { feature: "チームメンバー", free: "1名", pro: "1名", business: "最大10名" },
                  { feature: "APIアクセス", free: "なし", pro: "なし", business: "あり" },
                  { feature: "サポート", free: "コミュニティ", pro: "メール", business: "優先対応" },
                  { feature: "アナリティクス", free: "基本", pro: "高度", business: "高度" },
                ].map((row) => (
                  <tr key={row.feature} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 pr-6 text-slate-300">{row.feature}</td>
                    <td className="py-3.5 px-4 text-center text-slate-400">{row.free}</td>
                    <td className="py-3.5 px-4 text-center text-slate-200 font-medium bg-violet-500/5">{row.pro}</td>
                    <td className="py-3.5 px-4 text-center text-slate-400">{row.business}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <FAQSection />

      {/* CTA */}
      <CTASection />
    </>
  );
}
