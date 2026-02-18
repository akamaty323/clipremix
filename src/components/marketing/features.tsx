import {
  Brain,
  Captions,
  Download,
  Film,
  LayoutGrid,
  Sparkles,
  Timer,
  TrendingUp,
  Wand2,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AIコンテンツ分析",
    description:
      "AIが動画のすべての瞬間をスキャンし、最も魅力的な場面、感情的なピーク、共有する価値のある重要なインサイトを特定します。",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
  },
  {
    icon: Captions,
    title: "自動字幕生成",
    description:
      "カスタマイズ可能なスタイルの高精度な自動字幕。音声なしで視聴するSNSユーザーの大多数にリーチできます。",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  {
    icon: Film,
    title: "マルチフォーマット出力",
    description:
      "TikTok/Reels用の9:16、YouTube用の16:9、Instagram用の1:1でエクスポート。1つの動画からすべてのプラットフォームに対応。",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  },
  {
    icon: TrendingUp,
    title: "バイラルスコアリング",
    description:
      "エンゲージメント可能性、フックの強さ、感情的共鳴度に基づき、各クリップにAIスコアを自動付与します。",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
  },
  {
    icon: Wand2,
    title: "スタイルプリセット",
    description:
      "美しいビジュアルスタイルをワンクリックで適用。クリーンなミニマルからダイナミックなモーションまで、ブランドに合ったスタイルを選択。",
    color: "text-pink-400",
    bg: "bg-pink-500/10",
    border: "border-pink-500/20",
  },
  {
    icon: Timer,
    title: "超高速処理",
    description:
      "かつて数時間かかっていた作業が数分で完了。動画をアップロードするだけで、すぐに投稿できるクリップが出来上がります。",
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
  },
  {
    icon: LayoutGrid,
    title: "バッチ処理",
    description:
      "複数の動画を同時に処理。大量のコンテンツライブラリを管理するエージェンシーや多産なクリエイターに最適です。",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
  },
  {
    icon: Download,
    title: "ワンクリック出力",
    description:
      "動画ファイル、サムネイル、メタデータ、SRT字幕ファイルをZIPでまとめてダウンロード。すぐに投稿できる状態で提供。",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/20",
  },
  {
    icon: Sparkles,
    title: "スマートタイトル&フック",
    description:
      "各クリップにAIが最適なタイトルと冒頭フックを自動生成。スクロールを止め、SNSでのエンゲージメントを最大化します。",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="bg-slate-950 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-violet-400 mb-3">
            必要な機能がすべて揃う
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-50 leading-tight">
            素の動画からバイラルコンテンツへ、
            <br className="hidden sm:block" />
            すべて自動で
          </h2>
          <p className="mt-4 text-lg text-slate-400">
            ClipRemixがクリップ制作のすべての工程を担うので、
            あなたは素晴らしいコンテンツの制作に集中できます。
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group relative rounded-xl border border-slate-800 bg-slate-900 p-6 hover:border-slate-700 transition-all duration-200 hover:shadow-lg hover:shadow-slate-950/50"
              >
                {/* Subtle gradient on hover */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-slate-800/0 to-slate-800/0 group-hover:from-violet-900/5 group-hover:to-transparent transition-all duration-300" />

                <div className="relative">
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border ${feature.bg} ${feature.border} mb-4`}
                  >
                    <Icon className={`h-5 w-5 ${feature.color}`} />
                  </div>
                  <h3 className="text-base font-semibold text-slate-100 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
