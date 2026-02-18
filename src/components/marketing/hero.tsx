import Link from "next/link";
import { ArrowRight, Play, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-slate-950 pt-32 pb-20 lg:pt-40 lg:pb-28">
      {/* Background gradient effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[600px] rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute top-1/2 right-0 h-[400px] w-[400px] rounded-full bg-amber-500/5 blur-[100px]" />
        <div className="absolute bottom-0 left-0 h-[300px] w-[300px] rounded-full bg-violet-800/10 blur-[100px]" />
      </div>

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300 mb-8">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AIが動画を自動リミックス</span>
          </div>

          {/* Headline */}
          <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl xl:text-7xl leading-[1.1]">
            長い動画を
            <span className="relative mx-3">
              <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-violet-600">
                バズるクリップ
              </span>
              <span className="absolute -bottom-1 left-0 right-0 h-px bg-gradient-to-r from-violet-600/0 via-violet-500/80 to-violet-600/0" />
            </span>
            にAIで変換
          </h1>

          {/* Subtext */}
          <p className="mt-6 max-w-2xl text-lg text-slate-400 leading-relaxed">
            ポッドキャスト、インタビュー、ウェビナーをアップロードするだけ。AIがコンテンツを分析し、
            最高の瞬間を見つけ出し、字幕付きのショートクリップを数分で自動生成します。
          </p>

          {/* Stats */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-400" />
              <span>手動編集より10倍速い</span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-400" />
              <span>AIスコアリング</span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <div className="flex items-center gap-2">
              <Play className="h-4 w-4 text-emerald-400" />
              <span>自動字幕生成</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
            <Button
              size="lg"
              className="bg-violet-600 hover:bg-violet-500 text-white h-12 px-8 text-base font-semibold shadow-lg shadow-violet-900/30 hover:shadow-violet-800/40 transition-all duration-200"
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
              <Link href="#how-it-works">
                <Play className="mr-2 h-4 w-4 text-violet-400" />
                使い方を見る
              </Link>
            </Button>
          </div>

          {/* Trust signal */}
          <p className="mt-5 text-xs text-slate-600">
            クレジットカード不要 &middot; 無料プランで毎月3クリップ生成可能
          </p>

          {/* Demo preview */}
          <div className="mt-16 w-full max-w-5xl">
            <div className="relative rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden shadow-2xl shadow-slate-950">
              {/* Window chrome */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900/80">
                <div className="h-3 w-3 rounded-full bg-red-500/70" />
                <div className="h-3 w-3 rounded-full bg-amber-500/70" />
                <div className="h-3 w-3 rounded-full bg-emerald-500/70" />
                <div className="ml-3 flex-1 h-6 rounded bg-slate-800 max-w-sm" />
              </div>

              {/* App mock content */}
              <div className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-5 gap-6 min-h-64">
                {/* Video area */}
                <div className="lg:col-span-3 space-y-4">
                  <div className="aspect-video rounded-xl bg-slate-800 flex items-center justify-center border border-slate-700 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-900/20 to-slate-900/40" />
                    <div className="relative z-10 flex flex-col items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-violet-600/20 border border-violet-500/40 flex items-center justify-center">
                        <Play className="h-5 w-5 text-violet-400 ml-0.5" />
                      </div>
                      <span className="text-xs text-slate-500">動画プレビュー</span>
                    </div>
                    {/* Progress bar */}
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-700">
                      <div className="h-full w-2/5 bg-violet-500" />
                    </div>
                  </div>
                  {/* Timeline */}
                  <div className="h-12 rounded-lg bg-slate-800 border border-slate-700 px-4 flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-violet-500" />
                    <div className="flex-1 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                      <div className="h-full w-2/5 bg-gradient-to-r from-violet-600 to-violet-400 rounded-full" />
                    </div>
                    <span className="text-xs text-slate-500 font-mono">16:07 / 32:15</span>
                  </div>
                </div>

                {/* Clips panel */}
                <div className="lg:col-span-2 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-300">AIクリップ (5)</span>
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
                      完了
                    </Badge>
                  </div>
                  {[
                    { score: 9, title: "誰も教えてくれないこと...", time: "0:45 - 1:45" },
                    { score: 8, title: "最大のミスとは...", time: "5:20 - 6:20" },
                    { score: 9, title: "これが全てを変えた...", time: "18:30 - 19:30" },
                  ].map((clip, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700 hover:border-violet-500/40 transition-colors cursor-pointer group"
                    >
                      <div className="h-10 w-7 rounded bg-slate-700 flex-shrink-0 flex items-center justify-center">
                        <Play className="h-3 w-3 text-slate-400 group-hover:text-violet-400 transition-colors ml-0.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-300 truncate">{clip.title}</p>
                        <p className="text-xs text-slate-500">{clip.time} &middot; 60s</p>
                      </div>
                      <div className="flex-shrink-0">
                        <span className="text-xs font-bold text-amber-400">{clip.score}/10</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Glow under the demo */}
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 h-32 w-2/3 bg-violet-600/10 blur-3xl rounded-full pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
}
