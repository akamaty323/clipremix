"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, Search, SlidersHorizontal, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ProjectCard,
  ProjectCardSkeleton,
} from "@/components/dashboard/project-card";
import { useProjects, useDeleteProject } from "@/hooks/use-projects";
import { useProjectStore } from "@/stores/project-store";
import { cn } from "@/lib/utils";
import type { Database } from "@/types/database";

type ProjectStatus = Database["public"]["Tables"]["projects"]["Row"]["status"];

const statusFilters: { label: string; value: ProjectStatus | "all" }[] = [
  { label: "すべて", value: "all" },
  { label: "完了", value: "completed" },
  { label: "処理中", value: "processing" },
  { label: "待機中", value: "pending" },
  { label: "失敗", value: "failed" },
];

export default function ProjectsPage() {
  const { data: projects, isLoading } = useProjects();
  const deleteProject = useDeleteProject();
  const { filters, setFilters } = useProjectStore();
  const [searchQuery, setSearchQuery] = useState(filters.search ?? "");

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setSearchQuery(e.target.value);
    setFilters({ search: e.target.value });
  }

  function handleStatusFilter(status: ProjectStatus | "all") {
    setFilters({ status });
  }

  function handleDelete(id: string) {
    if (confirm("このプロジェクトを削除してもよろしいですか？")) {
      deleteProject.mutate(id);
    }
  }

  const filteredProjects = projects?.filter((project) => {
    const matchesStatus =
      !filters.status || filters.status === "all"
        ? true
        : project.status === filters.status;
    const matchesSearch =
      !filters.search
        ? true
        : project.title.toLowerCase().includes(filters.search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const activeFilter = filters.status ?? "all";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-50">プロジェクト</h1>
          <p className="mt-1 text-sm text-slate-400">
            合計 {projects?.length ?? 0} 件
          </p>
        </div>
        <Button
          asChild
          className="bg-violet-600 text-white hover:bg-violet-700"
        >
          <Link href="/projects/new">
            <Plus className="mr-2 h-4 w-4" />
            新規プロジェクト
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="プロジェクトを検索..."
            value={searchQuery}
            onChange={handleSearch}
            className="h-9 w-full rounded-md border border-slate-700 bg-slate-800 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
          />
        </div>

        {/* Status filter tabs */}
        <div className="flex items-center gap-1 flex-wrap">
          <SlidersHorizontal className="h-4 w-4 text-slate-400 mr-1" />
          {statusFilters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => handleStatusFilter(filter.value)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                activeFilter === filter.value
                  ? "bg-violet-600 text-white"
                  : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-100 border border-slate-700"
              )}
            >
              {filter.label}
              {filter.value !== "all" && projects && (
                <Badge
                  variant="outline"
                  className={cn(
                    "ml-1.5 border-0 px-1 text-xs",
                    activeFilter === filter.value
                      ? "bg-violet-500/50 text-white"
                      : "bg-slate-700 text-slate-400"
                  )}
                >
                  {projects.filter((p) => p.status === filter.value).length}
                </Badge>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Projects grid */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredProjects && filteredProjects.length > 0 ? (
        <div className="space-y-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <Card className="border-slate-700 bg-slate-800">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Film className="mb-4 h-12 w-12 text-slate-600" />
            {filters.search || filters.status !== "all" ? (
              <>
                <p className="text-sm font-medium text-slate-300">
                  条件に一致するプロジェクトがありません
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  検索条件またはフィルターを変更してみてください
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-4 text-violet-400 hover:text-violet-300"
                  onClick={() => {
                    setSearchQuery("");
                    setFilters({ search: "", status: "all" });
                  }}
                >
                  フィルターをクリア
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-slate-300">
                  プロジェクトはまだありません
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  最初のプロジェクトを作成してクリップを生成しましょう
                </p>
                <Button
                  asChild
                  className="mt-4 bg-violet-600 text-white hover:bg-violet-700"
                  size="sm"
                >
                  <Link href="/projects/new">
                    <Plus className="mr-2 h-4 w-4" />
                    新規プロジェクト
                  </Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
