"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderOpen,
  Settings,
  CreditCard,
  BookOpen,
  MessageCircle,
  Video,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

const mainNavItems = [
  {
    label: "ダッシュボード",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "プロジェクト",
    href: "/projects",
    icon: FolderOpen,
  },
  {
    label: "設定",
    href: "/settings",
    icon: Settings,
  },
  {
    label: "お支払い",
    href: "/settings/billing",
    icon: CreditCard,
  },
];

const bottomNavItems = [
  {
    label: "ドキュメント",
    href: "/docs",
    icon: BookOpen,
  },
  {
    label: "サポート",
    href: "/support",
    icon: MessageCircle,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-[220px] flex-col border-r border-slate-700 bg-slate-900">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600">
          <Video className="h-4 w-4 text-white" />
        </div>
        <span className="text-lg font-bold text-slate-50">ClipRemix</span>
      </div>

      {/* New Project Button */}
      <div className="px-3 pb-4">
        <Button
          asChild
          className="w-full bg-violet-600 text-white hover:bg-violet-700"
          size="sm"
        >
          <Link href="/projects/new">
            <Plus className="mr-2 h-4 w-4" />
            新規プロジェクト
          </Link>
        </Button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3">
        <ul className="space-y-1">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-violet-600/20 text-violet-400"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-50"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Separator */}
      <div className="px-3 py-2">
        <Separator className="bg-slate-700" />
      </div>

      {/* Bottom Navigation */}
      <nav className="px-3 pb-4">
        <ul className="space-y-1">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-50"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
