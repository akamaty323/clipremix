"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "対応している動画フォーマットは？",
    answer:
      "ClipRemixはMP4、MOV、WebM、AVI、MKV形式に対応しています。Proプランでは最大2時間・2GBまでの動画を処理できます。YouTube、Vimeoやその他の公開動画URLから直接インポートすることも可能です。",
  },
  {
    question: "AIはどのようにクリップする瞬間を選ぶ？",
    answer:
      "AIが動画全体を文字起こしし、感情的なピーク、強力なフック、驚くべき発言、情報密度の高い部分などの重要なシグナルをトランスクリプトから分析します。各クリップ候補はエンゲージメント可能性に基づいて1〜10点でスコアリングされます。AIが選んだクリップはいつでも確認・編集・差し替えが可能です。",
  },
  {
    question: "自動生成された字幕の精度は？",
    answer:
      "明瞭な日本語・英語音声に対して95%以上の精度を実現しています。エクスポート前にエディタで字幕の確認・編集が可能です。フォント、サイズ、色、位置など複数のスタイルオプションも利用できます。",
  },
  {
    question: "いつでもサブスクリプションをキャンセルできる？",
    answer:
      "はい、もちろんです。Proまたはビジネスプランのサブスクリプションはアカウント設定からいつでもキャンセルできます。現在の請求期間が終了するまで有料機能を引き続き利用できます。キャンセル手数料はかかりません。",
  },
  {
    question: "日本語以外の言語には対応していますか？",
    answer:
      "はい！日本語、英語、スペイン語、フランス語、ドイツ語、ポルトガル語、韓国語の文字起こしと字幕生成に対応しています。対応言語は随時追加予定です。AIによる分析・スコアリングも全対応言語で機能します。",
  },
  {
    question: "エクスポートできるアスペクト比は？",
    answer:
      "無料プランでは9:16（TikTok/Reels）と16:9（YouTube）を利用できます。ProおよびビジネスプランではさらにIn1:1（Instagramスクエア）と4:5（Instagramポートレート）が追加され、1つの動画からすべてのプラットフォームに対応できます。",
  },
  {
    question: "処理にどのくらい時間がかかりますか？",
    answer:
      "処理時間は動画の長さによります。30分の動画は通常3〜5分程度です。2時間の動画は約15〜20分かかります。Proプランの利用者は優先キューへのアクセスができるため、より速い処理時間が保証されます。",
  },
  {
    question: "チームやエージェンシー向けのプランはありますか？",
    answer:
      "ビジネスプランにはチームコラボレーション機能が含まれており、複数のチームメンバーが同じワークスペースにアクセスできます。より大規模なエージェンシーやカスタム要件については、エンタープライズプランについてお気軽にお問い合わせください。",
  },
];

interface FAQItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}

function FAQItem({ question, answer, isOpen, onToggle }: FAQItemProps) {
  return (
    <div className="border-b border-slate-800 last:border-0">
      <button
        className="flex w-full items-center justify-between py-5 text-left gap-4 group"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span className="text-sm font-medium text-slate-200 group-hover:text-slate-50 transition-colors">
          {question}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 flex-shrink-0 text-slate-500 transition-transform duration-200 group-hover:text-slate-300",
            isOpen && "rotate-180"
          )}
        />
      </button>
      <div
        className={cn(
          "overflow-hidden transition-all duration-200",
          isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <p className="pb-5 text-sm text-slate-400 leading-relaxed">{answer}</p>
      </div>
    </div>
  );
}

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-slate-950 py-24 lg:py-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-12">
          <p className="text-sm font-semibold uppercase tracking-wider text-violet-400 mb-3">
            よくある質問
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-50">
            よくある質問
          </h2>
          <p className="mt-4 text-lg text-slate-400">
            お探しの情報が見つからない場合は{" "}
            <a
              href="/contact"
              className="text-violet-400 hover:text-violet-300 underline-offset-4 hover:underline transition-colors"
            >
              サポートチームへお問い合わせ
            </a>
            ください。
          </p>
        </div>

        {/* FAQ list */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 px-6 py-2">
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
