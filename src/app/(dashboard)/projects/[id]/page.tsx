"use client";

import { useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Share2,
  Download,
  AlertCircle,
  Loader2,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { VideoPlayer } from "@/components/editor/video-player";
import { Timeline } from "@/components/editor/timeline";
import { ClipList } from "@/components/editor/clip-list";
import { TranscriptView } from "@/components/editor/transcript-view";
import { ExportDialog } from "@/components/editor/export-dialog";
import { useProject } from "@/hooks/use-projects";
import { useClips } from "@/hooks/use-clips";
import { useProjectRealtime } from "@/hooks/use-realtime";
import { useEditorStore } from "@/stores/editor-store";
import type { TranscriptSegment } from "@/stores/editor-store";
import { cn } from "@/lib/utils";

function getStatusBadge(status: string) {
  switch (status) {
    case "completed":
      return (
        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 border">
          完了
        </Badge>
      );
    case "processing":
      return (
        <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 border">
          <Loader2 className="mr-1 h-3 w-3 animate-spin" />
          処理中
        </Badge>
      );
    case "failed":
      return (
        <Badge className="bg-red-500/20 text-red-400 border-red-500/30 border">
          <AlertCircle className="mr-1 h-3 w-3" />
          失敗
        </Badge>
      );
    default:
      return (
        <Badge className="bg-slate-500/20 text-slate-400 border-slate-500/30 border">
          {status}
        </Badge>
      );
  }
}

export default function EditorPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;

  const {
    project,
    setProject,
    clips,
    selectedClipId,
    setSelectedClip,
    setTranscript,
    showTranscript,
    setShowTranscript,
    setExportDialogOpen,
    exportSelectedIds,
    setCurrentTime,
  } = useEditorStore();

  // Fetch project
  const projectQuery = useProject(projectId);

  // Fetch clips
  const clipsQuery = useClips(projectId);

  // Realtime updates
  useProjectRealtime({ projectId });

  // Sync project to store
  useEffect(() => {
    if (projectQuery.data) {
      setProject(projectQuery.data);

      // Parse transcript from project data
      if (projectQuery.data.transcript) {
        try {
          const parsed = JSON.parse(
            projectQuery.data.transcript
          ) as TranscriptSegment[];
          setTranscript(parsed);
        } catch {
          // transcript might be plain text - convert to segments
          const lines = projectQuery.data.transcript.split("\n").filter(Boolean);
          const segments: TranscriptSegment[] = lines.map((text, i) => ({
            id: `seg-${i}`,
            start: i * 10,
            end: (i + 1) * 10,
            text,
          }));
          setTranscript(segments);
        }
      }
    }
  }, [projectQuery.data, setProject, setTranscript]);

  // Get preview URL for selected clip
  const selectedClip = clips.find((c) => c.id === selectedClipId);
  const previewUrl = selectedClip?.output_url ?? null;

  // Keyboard shortcuts for clip navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      const currentIndex = clips.findIndex((c) => c.id === selectedClipId);

      switch (e.key) {
        case "[":
          e.preventDefault();
          if (currentIndex > 0) {
            const prev = clips[currentIndex - 1];
            setSelectedClip(prev.id);
            setCurrentTime(prev.start_time);
          }
          break;
        case "]":
          e.preventDefault();
          if (currentIndex < clips.length - 1) {
            const next = clips[currentIndex + 1];
            setSelectedClip(next.id);
            setCurrentTime(next.start_time);
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [clips, selectedClipId, setSelectedClip, setCurrentTime]);

  // Error state
  if (projectQuery.error) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-3 h-12 w-12 text-red-400" />
          <h2 className="text-lg font-semibold text-slate-200">
            プロジェクトの読み込みに失敗しました
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {projectQuery.error.message}
          </p>
          <Button
            asChild
            className="mt-4 bg-violet-600 text-white hover:bg-violet-700"
          >
            <Link href="/projects">プロジェクト一覧に戻る</Link>
          </Button>
        </div>
      </div>
    );
  }

  const currentProject = project ?? projectQuery.data;

  return (
    <TooltipProvider>
      <div className="flex h-full flex-col gap-4">
        {/* Top bar */}
        <header className="flex flex-shrink-0 items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  asChild
                  className="text-slate-400 hover:text-slate-50 shrink-0"
                >
                  <Link href="/projects">
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">プロジェクト一覧に戻る</TooltipContent>
            </Tooltip>

            <div className="min-w-0">
              <h1 className="truncate text-lg font-semibold text-slate-100">
                {currentProject?.title ?? "読み込み中..."}
              </h1>
            </div>

            {currentProject && getStatusBadge(currentProject.status)}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-700 hover:text-slate-50"
                >
                  <Share2 className="mr-2 h-4 w-4" />
                  共有
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">プロジェクトを共有</TooltipContent>
            </Tooltip>

            <Button
              size="sm"
              onClick={() => setExportDialogOpen(true)}
              disabled={exportSelectedIds.size === 0}
              className="bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-50"
              aria-label={`${exportSelectedIds.size}件のクリップをエクスポート`}
            >
              <Download className="mr-2 h-4 w-4" />
              エクスポート{exportSelectedIds.size > 0 ? ` (${exportSelectedIds.size})` : ""}
            </Button>
          </div>
        </header>

        {/* Processing notice */}
        {currentProject?.status === "processing" && (
          <div className="flex shrink-0 items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-300">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>動画を処理中... 完了したクリップから順に表示されます。</span>
          </div>
        )}

        {currentProject?.status === "failed" && (
          <div className="flex shrink-0 items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
            <AlertCircle className="h-4 w-4" />
            <span>
              {currentProject.error_message ?? "処理に失敗しました。もう一度お試しください。"}
            </span>
          </div>
        )}

        {/* Main editor layout */}
        <div className="flex flex-1 flex-col gap-4 overflow-hidden lg:flex-row">
          {/* Left panel: video player + timeline */}
          <div className="flex flex-col gap-4 lg:flex-1">
            {/* Mobile: Tab view */}
            <div className="block lg:hidden">
              <Tabs defaultValue="preview">
                <TabsList className="bg-slate-800 border border-slate-700">
                  <TabsTrigger
                    value="preview"
                    className="data-[state=active]:bg-violet-600 data-[state=active]:text-white text-slate-400"
                  >
                    プレビュー
                  </TabsTrigger>
                  <TabsTrigger
                    value="clips"
                    className="data-[state=active]:bg-violet-600 data-[state=active]:text-white text-slate-400"
                  >
                    クリップ ({clips.length})
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="preview" className="mt-3">
                  <VideoPlayerSection
                    previewUrl={previewUrl}
                    projectId={projectId}
                    project={currentProject}
                  />
                </TabsContent>
                <TabsContent value="clips" className="mt-3">
                  <ClipList
                    projectId={projectId}
                    isLoading={clipsQuery.isLoading}
                  />
                </TabsContent>
              </Tabs>
            </div>

            {/* Desktop: side by side */}
            <div className="hidden lg:flex lg:flex-col lg:gap-4 lg:h-full">
              <VideoPlayerSection
                previewUrl={previewUrl}
                projectId={projectId}
                project={currentProject}
              />
            </div>
          </div>

          {/* Right panel: clip list (desktop only) */}
          <div className="hidden lg:flex lg:w-[380px] lg:flex-col lg:overflow-y-auto">
            <ClipList
              projectId={projectId}
              isLoading={clipsQuery.isLoading}
              className="flex-1"
            />
          </div>
        </div>

        {/* Transcript panel */}
        {showTranscript && (
          <div className="shrink-0 max-h-44">
            <TranscriptView />
          </div>
        )}

        {/* Show transcript button when hidden */}
        {!showTranscript && (
          <div className="shrink-0 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowTranscript(true)}
              className="text-slate-500 hover:text-slate-300"
            >
              <FileText className="mr-2 h-3.5 w-3.5" />
              文字起こしを表示
            </Button>
          </div>
        )}

        {/* Export dialog */}
        {currentProject && (
          <ExportDialog
            projectId={projectId}
            projectTitle={currentProject.title}
          />
        )}
      </div>
    </TooltipProvider>
  );
}

// Extracted video + timeline section for reuse in tabs/desktop
interface VideoPlayerSectionProps {
  previewUrl: string | null;
  projectId: string;
  project: { duration?: number | null } | undefined | null;
}

function VideoPlayerSection({
  previewUrl,
  projectId,
  project,
}: VideoPlayerSectionProps) {
  const { setDuration } = useEditorStore();

  // Set project duration into store
  useEffect(() => {
    if (project?.duration) {
      setDuration(project.duration);
    }
  }, [project?.duration, setDuration]);

  return (
    <div className="flex flex-col gap-4">
      {/* Video player */}
      <VideoPlayer
        src={previewUrl}
        className="w-full"
      />

      {/* Timeline */}
      <div className="rounded-xl border border-slate-700/50 bg-slate-800/30 p-4">
        <Timeline />
      </div>
    </div>
  );
}
