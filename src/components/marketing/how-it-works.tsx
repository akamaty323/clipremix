import { Upload, Cpu, Download } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Upload,
    title: "動画をアップロード",
    description:
      "最大2時間の動画ファイルをドラッグ&ドロップするか、YouTubeのURLを貼り付けるだけ。MP4、MOV、WebMなど多数の形式に対応。",
    details: [
      "MP4、MOV、WebM対応",
      "最大2時間・2GB",
      "YouTube URLインポート",
      "即時プレビュー",
    ],
    color: "violet",
  },
  {
    number: "02",
    icon: Cpu,
    title: "AIが処理・分析",
    description:
      "AIが動画を文字起こしし、高エンゲージメントの瞬間を特定して各クリップをスコアリング、タイトルとフックを自動生成します。",
    details: [
      "音声の文字起こし",
      "ハイライト検出",
      "バイラルスコアリング",
      "タイトル自動生成",
    ],
    color: "amber",
  },
  {
    number: "03",
    icon: Download,
    title: "エクスポート&シェア",
    description:
      "クリップを確認・微調整してエクスポート。動画、サムネイル、字幕、メタデータをZIPでダウンロード。すぐに投稿できます。",
    details: [
      "動画+字幕セット",
      "カスタムアスペクト比",
      "サムネイル自動生成",
      "メタデータ付き",
    ],
    color: "emerald",
  },
];

const colorMap = {
  violet: {
    number: "text-violet-500",
    icon: "text-violet-400",
    iconBg: "bg-violet-500/10 border-violet-500/20",
    bullet: "bg-violet-500",
    connector: "from-violet-500/40",
    glow: "from-violet-600/20",
  },
  amber: {
    number: "text-amber-500",
    icon: "text-amber-400",
    iconBg: "bg-amber-500/10 border-amber-500/20",
    bullet: "bg-amber-500",
    connector: "from-amber-500/40",
    glow: "from-amber-600/20",
  },
  emerald: {
    number: "text-emerald-500",
    icon: "text-emerald-400",
    iconBg: "bg-emerald-500/10 border-emerald-500/20",
    bullet: "bg-emerald-500",
    connector: "from-emerald-500/40",
    glow: "from-emerald-600/20",
  },
};

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-slate-900 py-24 lg:py-32 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <p className="text-sm font-semibold uppercase tracking-wider text-violet-400 mb-3">
            シンプルなワークフロー
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-50 leading-tight">
            アップロードからエクスポートまで
            <br />
            たった3ステップ
          </h2>
          <p className="mt-4 text-lg text-slate-400">
            学習コスト不要、複雑なタイムライン編集も不要。
            アップロードするだけで、あとはAIにお任せ。
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-6 relative">
          {/* Connector lines (desktop only) */}
          <div className="hidden lg:block absolute top-16 left-1/3 right-1/3 h-px bg-gradient-to-r from-violet-500/40 via-amber-500/40 to-emerald-500/40" />

          {steps.map((step, index) => {
            const colors = colorMap[step.color as keyof typeof colorMap];
            const Icon = step.icon;

            return (
              <div key={index} className="relative flex flex-col">
                {/* Card */}
                <div className="flex-1 rounded-2xl border border-slate-800 bg-slate-950 p-8 hover:border-slate-700 transition-all duration-200 group">
                  {/* Step number + icon */}
                  <div className="flex items-start gap-4 mb-6">
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${colors.iconBg} flex-shrink-0 group-hover:scale-110 transition-transform duration-200`}
                    >
                      <Icon className={`h-6 w-6 ${colors.icon}`} />
                    </div>
                    <span className={`text-5xl font-black ${colors.number} opacity-30 leading-none mt-1`}>
                      {step.number}
                    </span>
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-semibold text-slate-50 mb-3">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-6">
                    {step.description}
                  </p>

                  {/* Details list */}
                  <ul className="space-y-2">
                    {step.details.map((detail, i) => (
                      <li key={i} className="flex items-center gap-2.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${colors.bullet} flex-shrink-0`} />
                        <span className="text-sm text-slate-400">{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Arrow between steps (mobile) */}
                {index < steps.length - 1 && (
                  <div className="lg:hidden flex justify-center py-4">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-slate-700">
                      <path d="M12 5v14M5 12l7 7 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom note */}
        <p className="mt-12 text-center text-sm text-slate-600">
          平均処理時間：1時間の動画で5分以内
        </p>
      </div>
    </section>
  );
}
