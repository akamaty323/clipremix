"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  MoreHorizontal,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Film,
  Youtube,
  Link as LinkIcon,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { Database } from "@/types/database";

type Project = Database["public"]["Tables"]["projects"]["Row"];

interface ProjectCardProps {
  project: Project;
  onDelete?: (id: string) => void;
}

function StatusBadge({ status }: { status: Project["status"] }) {
  const config = {
    pending: {
      label: "待機中",
      className: "bg-slate-700 text-slate-300",
      icon: Clock,
    },
    uploading: {
      label: "アップロード中",
      className: "bg-blue-900/50 text-blue-300",
      icon: Loader2,
    },
    processing: {
      label: "処理中",
      className: "bg-amber-900/50 text-amber-300",
      icon: Loader2,
    },
    completed: {
      label: "完了",
      className: "bg-emerald-900/50 text-emerald-300",
      icon: CheckCircle2,
    },
    failed: {
      label: "失敗",
      className: "bg-red-900/50 text-red-300",
      icon: AlertCircle,
    },
  };

  const { label, className, icon: Icon } = config[status];

  return (
    <Badge
      variant="outline"
      className={cn(
        "flex items-center gap-1 border-0 text-xs font-medium",
        className
      )}
    >
      <Icon
        className={cn(
          "h-3 w-3",
          (status === "uploading" || status === "processing") && "animate-spin"
        )}
      />
      {label}
    </Badge>
  );
}

function SourceIcon({ type }: { type: Project["source_type"] }) {
  const icons = {
    upload: Film,
    youtube: Youtube,
    url: LinkIcon,
  };
  const Icon = icons[type];
  return <Icon className="h-4 w-4 text-slate-400" />;
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "--";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function ProjectCard({ project, onDelete }: ProjectCardProps) {
  const isProcessing =
    project.status === "processing" || project.status === "uploading";
  const isCompleted = project.status === "completed";
  const isFailed = project.status === "failed";

  const createdAt = new Date(project.created_at);
  const timeAgo = formatDistanceToNow(createdAt, { addSuffix: true });

  return (
    <Card className="group border-slate-700 bg-slate-800 transition-colors hover:border-slate-600 hover:bg-slate-750">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Thumbnail placeholder */}
          <div className="relative flex h-16 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-700">
            <Film className="h-6 w-6 text-slate-500" />
            {isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60">
                <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="truncate text-sm font-semibold text-slate-100">
                  {project.title}
                </h3>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                  <SourceIcon type={project.source_type} />
                  <span>{formatDuration(project.duration)}</span>
                  <span>•</span>
                  <span>{project.target_count} クリップ</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <StatusBadge status={project.status} />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-slate-50"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">プロジェクトの操作</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-40 border-slate-700 bg-slate-800 text-slate-100"
                  >
                    {isCompleted && (
                      <DropdownMenuItem
                        asChild
                        className="cursor-pointer hover:bg-slate-700 focus:bg-slate-700"
                      >
                        <Link href={`/projects/${project.id}`}>
                          <ExternalLink className="mr-2 h-3.5 w-3.5" />
                          エディタを開く
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator className="bg-slate-700" />
                    <DropdownMenuItem
                      className="cursor-pointer text-red-400 hover:bg-slate-700 focus:bg-slate-700"
                      onClick={() => onDelete?.(project.id)}
                    >
                      <Trash2 className="mr-2 h-3.5 w-3.5" />
                      削除
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Processing progress */}
            {isProcessing && (
              <div className="mt-2">
                <Progress
                  value={45}
                  className="h-1.5 bg-slate-700"
                  aria-label="Processing progress"
                />
                <p className="mt-1 text-xs text-slate-400">クリップを生成中...</p>
              </div>
            )}

            {/* Error message */}
            {isFailed && project.error_message && (
              <p className="mt-1.5 text-xs text-red-400 line-clamp-1">
                {project.error_message}
              </p>
            )}

            {/* Footer */}
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-slate-500">{timeAgo}</span>
              {isCompleted && (
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs text-violet-400 hover:text-violet-300 hover:bg-violet-900/30"
                >
                  <Link href={`/projects/${project.id}`}>開く</Link>
                </Button>
              )}
              {isProcessing && (
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs text-slate-400 hover:text-slate-200"
                >
                  <Link href={`/projects/${project.id}`}>確認</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ProjectCardSkeleton() {
  return (
    <Card className="border-slate-700 bg-slate-800">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Skeleton className="h-16 w-24 flex-shrink-0 rounded-lg bg-slate-700" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4 bg-slate-700" />
            <Skeleton className="h-3 w-1/2 bg-slate-700" />
            <Skeleton className="h-3 w-1/4 bg-slate-700" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
