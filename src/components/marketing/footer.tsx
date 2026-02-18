import Link from "next/link";
import { Scissors, Twitter, Github, Youtube } from "lucide-react";

const footerLinks = {
  プロダクト: [
    { href: "#features", label: "機能" },
    { href: "#how-it-works", label: "使い方" },
    { href: "/pricing", label: "料金" },
    { href: "/changelog", label: "更新履歴" },
  ],
  会社情報: [
    { href: "/about", label: "会社概要" },
    { href: "/blog", label: "ブログ" },
    { href: "/careers", label: "採用情報" },
    { href: "/contact", label: "お問い合わせ" },
  ],
  法的情報: [
    { href: "/privacy", label: "プライバシーポリシー" },
    { href: "/terms", label: "利用規約" },
    { href: "/cookies", label: "Cookieポリシー" },
  ],
};

const socialLinks = [
  { href: "https://twitter.com", label: "Twitter", icon: Twitter },
  { href: "https://github.com", label: "GitHub", icon: Github },
  { href: "https://youtube.com", label: "YouTube", icon: Youtube },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 group w-fit">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 group-hover:bg-violet-500 transition-colors">
                <Scissors className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-50">ClipRemix</span>
            </Link>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed max-w-xs">
              AIの力で長尺動画をバイラルなショートクリップに変換。
              スピード重視のクリエイターのために作られました。
            </p>
            <div className="mt-6 flex items-center gap-4">
              {socialLinks.map(({ href, label, icon: Icon }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="text-slate-500 hover:text-slate-300 transition-colors"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div className="lg:col-span-3 grid grid-cols-3 gap-8">
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {category}
                </h3>
                <ul className="mt-4 space-y-3">
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="text-sm text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} ClipRemix. All rights reserved.
          </p>
          <p className="text-xs text-slate-600">
            世界中のクリエイターへ、情熱を込めて
          </p>
        </div>
      </div>
    </footer>
  );
}
