import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="bg-slate-950 py-24 lg:py-32 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[300px] w-[300px] rounded-full bg-violet-600/15 blur-[60px]" />
      </div>

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300 mb-8">
          <Sparkles className="h-3.5 w-3.5" />
          <span>数分で制作を始められます</span>
        </div>

        {/* Headline */}
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-50 leading-tight mb-6">
          コンテンツ制作を
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-violet-600">
            10倍に加速しませんか？
          </span>
        </h2>

        {/* Subtext */}
        <p className="text-lg text-slate-400 mb-10 max-w-xl mx-auto">
          すでに何千人ものクリエイターがClipRemixを使い、毎週あらゆるプラットフォームで
          コンテンツを展開しています。
        </p>

        {/* Social proof numbers */}
        <div className="flex flex-wrap items-center justify-center gap-8 mb-12">
          {[
            { value: "10,000+", label: "クリエイター数" },
            { value: "500K+", label: "生成済みクリップ数" },
            { value: "4.9/5", label: "平均評価" },
          ].map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-bold text-slate-50">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            className="bg-violet-600 hover:bg-violet-500 text-white h-12 px-10 text-base font-semibold shadow-xl shadow-violet-900/30 hover:shadow-violet-800/40 transition-all duration-200"
            asChild
          >
            <Link href="/sign-up">
              無料で始める
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-12 px-8 text-base border-slate-700 text-slate-300 hover:text-slate-50 hover:border-slate-600 bg-transparent"
            asChild
          >
            <Link href="/pricing">料金を見る</Link>
          </Button>
        </div>

        {/* Trust signals */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600">
          <span>クレジットカード不要</span>
          <span className="h-3 w-px bg-slate-800 hidden sm:block" />
          <span>3クリップ無料付き</span>
          <span className="h-3 w-px bg-slate-800 hidden sm:block" />
          <span>いつでもキャンセル可能</span>
        </div>
      </div>
    </section>
  );
}
