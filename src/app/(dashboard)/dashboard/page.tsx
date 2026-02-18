"use client";

import Link from "next/link";
import {
  Film,
  Scissors,
  BarChart3,
  Upload,
  Youtube,
  Link as LinkIcon,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProjectCard, ProjectCardSkeleton } from "@/components/dashboard/project-card";
import { useProjects, useDeleteProject } from "@/hooks/use-projects";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
}

function StatCard({ title, value, subtitle, icon }: StatCardProps) {
  return (
    <Card className="border-slate-700 bg-slate-800">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-400">{title}</p>
            <p className="mt-1 text-2xl font-bold text-slate-50">{value}</p>
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600/20 text-violet-400">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { data: projects, isLoading } = useProjects();
  const deleteProject = useDeleteProject();

  const recentProjects = projects?.slice(0, 5) ?? [];
  const completedCount = projects?.filter((p) => p.status === "completed").length ?? 0;
  const totalClips = completedCount * 5; // placeholder estimate
  const usedQuota = projects?.length ?? 0;

  function handleDelete(id: string) {
    if (confirm("このプロジェクトを削除してもよろしいですか？")) {
      deleteProject.mutate(id);
    }
  }

  return (
    <div className="space-y-8">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-50">ダッシュボード</h1>
        <p className="mt-1 text-sm text-slate-400">
          お帰りなさい。プロジェクトの状況をご確認ください。
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="プロジェクト"
          value={completedCount}
          subtitle="今月の完了数"
          icon={<Film className="h-5 w-5" />}
        />
        <StatCard
          title="生成クリップ数"
          value={totalClips}
          subtitle="合計生成数"
          icon={<Scissors className="h-5 w-5" />}
        />
        <StatCard
          title="クォータ"
          value={`${usedQuota}/30`}
          subtitle="今月の使用量"
          icon={<BarChart3 className="h-5 w-5" />}
        />
      </div>

      {/* Quick Upload Area */}
      <Card className="border-slate-700 border-dashed bg-slate-800/50">
        <CardContent className="flex flex-col items-center justify-center px-6 py-10">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-violet-600/20">
            <Film className="h-7 w-7 text-violet-400" />
          </div>
          <h2 className="mb-1 text-base font-semibold text-slate-100">
            新しいプロジェクトを作成
          </h2>
          <p className="mb-6 text-sm text-slate-400 text-center max-w-sm">
            動画をアップロードするか YouTube URL を貼り付けて、AIでバズるショートクリップを自動生成
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              asChild
              className="bg-violet-600 text-white hover:bg-violet-700"
            >
              <Link href="/projects/new?source=upload">
                <Upload className="mr-2 h-4 w-4" />
                ファイルをアップロード
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-slate-50"
            >
              <Link href="/projects/new?source=youtube">
                <Youtube className="mr-2 h-4 w-4" />
                YouTube URL
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="text-slate-400 hover:text-slate-50"
            >
              <Link href="/projects/new?source=url">
                <LinkIcon className="mr-2 h-4 w-4" />
                その他の URL
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Projects */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">
            最近のプロジェクト
          </h2>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-slate-400 hover:text-slate-50"
          >
            <Link href="/projects">
              すべて見る
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <ProjectCardSkeleton key={i} />
            ))}
          </div>
        ) : recentProjects.length === 0 ? (
          <Card className="border-slate-700 bg-slate-800">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Film className="mb-3 h-10 w-10 text-slate-600" />
              <p className="text-sm text-slate-400">プロジェクトはまだありません</p>
              <p className="mt-1 text-xs text-slate-500">
                最初のプロジェクトを作成して始めましょう
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {recentProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
