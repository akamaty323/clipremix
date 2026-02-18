"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const plans = [
  {
    id: "free",
    name: "無料",
    description: "ClipRemixをお試しいただくのに最適",
    monthlyPrice: 0,
    yearlyPrice: 0,
    cta: "無料で始める",
    ctaHref: "/sign-up",
    popular: false,
    features: [
      { label: "月3動画まで", included: true },
      { label: "1動画30分まで", included: true },
      { label: "1動画3クリップまで", included: true },
      { label: "基本字幕スタイル", included: true },
      { label: "9:16 & 16:9 出力", included: true },
      { label: "透かしなし", included: false },
      { label: "全スタイルプリセット", included: false },
      { label: "優先処理", included: false },
      { label: "チームコラボ", included: false },
      { label: "APIアクセス", included: false },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "コンスタントに発信するクリエイター向け",
    monthlyPrice: 1980,
    yearlyPrice: 1584,
    cta: "Proを始める",
    ctaHref: "/sign-up?plan=pro",
    popular: true,
    features: [
      { label: "月30動画まで", included: true },
      { label: "1動画2時間まで", included: true },
      { label: "1動画10クリップまで", included: true },
      { label: "全字幕スタイル", included: true },
      { label: "全アスペクト比", included: true },
      { label: "透かしなし", included: true },
      { label: "全スタイルプリセット", included: true },
      { label: "優先処理", included: true },
      { label: "チームコラボ", included: false },
      { label: "APIアクセス", included: false },
    ],
  },
  {
    id: "business",
    name: "ビジネス",
    description: "エージェンシー・ヘビーユーザー向け",
    monthlyPrice: 9800,
    yearlyPrice: 7840,
    cta: "お問い合わせ",
    ctaHref: "/contact",
    popular: false,
    features: [
      { label: "動画数無制限", included: true },
      { label: "1動画4時間まで", included: true },
      { label: "クリップ数無制限", included: true },
      { label: "全字幕スタイル", included: true },
      { label: "全アスペクト比", included: true },
      { label: "透かしなし", included: true },
      { label: "全スタイルプリセット", included: true },
      { label: "優先処理", included: true },
      { label: "チームコラボ", included: true },
      { label: "APIアクセス", included: true },
    ],
  },
];

interface PricingTableProps {
  showToggle?: boolean;
}

export function PricingTable({ showToggle = true }: PricingTableProps) {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <div>
      {/* Billing toggle */}
      {showToggle && (
        <div className="flex items-center justify-center gap-4 mb-12">
          <span
            className={cn(
              "text-sm font-medium transition-colors",
              !isYearly ? "text-slate-50" : "text-slate-500"
            )}
          >
            月払い
          </span>
          <button
            onClick={() => setIsYearly(!isYearly)}
            className={cn(
              "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
              isYearly ? "bg-violet-600" : "bg-slate-700"
            )}
            role="switch"
            aria-checked={isYearly}
            aria-label="年払いに切り替え"
          >
            <span
              className={cn(
                "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                isYearly ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
          <span
            className={cn(
              "text-sm font-medium transition-colors",
              isYearly ? "text-slate-50" : "text-slate-500"
            )}
          >
            年払い
          </span>
          {isYearly && (
            <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
              20%お得
            </Badge>
          )}
        </div>
      )}

      {/* Pricing cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {plans.map((plan) => {
          const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;

          return (
            <div
              key={plan.id}
              className={cn(
                "relative rounded-2xl border p-8 flex flex-col transition-all duration-200",
                plan.popular
                  ? "border-violet-500/50 bg-slate-900 shadow-xl shadow-violet-900/20"
                  : "border-slate-800 bg-slate-900 hover:border-slate-700"
              )}
            >
              {/* Popular badge */}
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-4 py-1 text-xs font-semibold text-white shadow-lg">
                    <Zap className="h-3 w-3" />
                    人気No.1
                  </div>
                </div>
              )}

              {/* Plan header */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-slate-50">{plan.name}</h3>
                <p className="mt-1 text-sm text-slate-400">{plan.description}</p>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-slate-400 text-sm">
                    {plan.monthlyPrice === 0 ? "" : "¥"}
                  </span>
                  <span className="text-4xl font-bold text-slate-50">
                    {plan.monthlyPrice === 0
                      ? "無料"
                      : price.toLocaleString("ja-JP")}
                  </span>
                  {plan.monthlyPrice > 0 && (
                    <span className="text-slate-400 text-sm">/月</span>
                  )}
                </div>

                {isYearly && plan.yearlyPrice > 0 && (
                  <p className="mt-1 text-xs text-emerald-400">
                    年額 ¥{(plan.yearlyPrice * 12).toLocaleString("ja-JP")}/年で請求
                  </p>
                )}
              </div>

              {/* CTA button */}
              <Button
                className={cn(
                  "w-full mb-8",
                  plan.popular
                    ? "bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-900/30"
                    : plan.id === "free"
                    ? "border border-slate-700 bg-transparent text-slate-300 hover:bg-slate-800 hover:text-slate-50"
                    : "border border-slate-700 bg-transparent text-slate-300 hover:bg-slate-800 hover:text-slate-50"
                )}
                asChild
              >
                <Link href={plan.ctaHref}>{plan.cta}</Link>
              </Button>

              {/* Features */}
              <ul className="flex-1 space-y-3">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3">
                    {feature.included ? (
                      <Check className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <X className="h-4 w-4 text-slate-700 flex-shrink-0" />
                    )}
                    <span
                      className={cn(
                        "text-sm",
                        feature.included ? "text-slate-300" : "text-slate-600"
                      )}
                    >
                      {feature.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Note */}
      <p className="mt-10 text-center text-sm text-slate-600">
        有料機能は14日間無料トライアル付き &middot; 始めるのにクレジットカード不要
      </p>
    </div>
  );
}
