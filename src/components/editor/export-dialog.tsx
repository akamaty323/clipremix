"use client";

import { useState, useMemo } from "react";
import {
  Download,
  FileVideo,
  Image,
  FileJson,
  FileText,
  X,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/stores/editor-store";
import { useExportClips } from "@/hooks/use-clips";

type ExportFormat = "zip" | "individual";

interface ExportDialogProps {
  projectId: string;
  projectTitle: string;
}

export function ExportDialog({ projectId, projectTitle }: ExportDialogProps) {
  const {
    clips,
    exportSelectedIds,
    toggleExportSelected,
    isExportDialogOpen,
    setExportDialogOpen,
  } = useEditorStore();

  const [format, setFormat] = useState<ExportFormat>("zip");
  const [includeVideo, setIncludeVideo] = useState(true);
  const [includeThumbnails, setIncludeThumbnails] = useState(true);
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [includeSubtitles, setIncludeSubtitles] = useState(true);

  const exportClips = useExportClips();

  const selectedClips = useMemo(
    () => clips.filter((c) => exportSelectedIds.has(c.id)),
    [clips, exportSelectedIds]
  );

  // Estimate size (rough estimate: ~50MB per clip)
  const estimatedSizeMB = useMemo(() => {
    let size = 0;
    selectedClips.forEach((clip) => {
      if (includeVideo) size += clip.file_size ? clip.file_size / (1024 * 1024) : 50;
      if (includeThumbnails) size += 0.3;
      if (includeMetadata) size += 0.01;
      if (includeSubtitles) size += 0.05;
    });
    return Math.round(size);
  }, [selectedClips, includeVideo, includeThumbnails, includeMetadata, includeSubtitles]);

  const projectSlug = projectTitle.toLowerCase().replace(/[^a-z0-9]+/g, "_");

  const handleExport = async () => {
    await exportClips.mutateAsync({
      projectId,
      clipIds: selectedClips.map((c) => c.id),
      format,
      includeVideo,
      includeThumbnails,
      includeMetadata,
      includeSubtitles,
    });
    setExportDialogOpen(false);
  };

  return (
    <Dialog open={isExportDialogOpen} onOpenChange={setExportDialogOpen}>
      <DialogContent className="max-w-lg bg-slate-900 border-slate-700 text-slate-50">
        <DialogHeader>
          <DialogTitle className="text-slate-50">クリップをエクスポート</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* Summary */}
          <p className="text-sm text-slate-400">
            選択中のクリップ:{" "}
            <span className="font-semibold text-slate-200">
              {clips.length}件中 {selectedClips.length}件
            </span>
          </p>

          {/* Clip selection list */}
          <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-700/50 bg-slate-800/30 divide-y divide-slate-700/30">
            {clips.map((clip, i) => {
              const isSelected = exportSelectedIds.has(clip.id);
              return (
                <button
                  key={clip.id}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors",
                    isSelected
                      ? "text-slate-100 hover:bg-slate-700/30"
                      : "text-slate-500 hover:bg-slate-700/20"
                  )}
                  onClick={() => toggleExportSelected(clip.id)}
                >
                  {/* Checkbox */}
                  <div
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                      isSelected
                        ? "bg-violet-600 border-violet-600"
                        : "border-slate-600"
                    )}
                  >
                    {isSelected && (
                      <svg
                        className="h-3 w-3 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>

                  <span className="flex-1 truncate text-sm">
                    {i + 1}. {clip.title}
                  </span>

                  <div className="flex items-center gap-3 text-xs text-slate-500 shrink-0">
                    <span>{clip.duration}s</span>
                    {clip.score !== null && (
                      <span className="text-violet-400">{clip.score}/10</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <Separator className="bg-slate-700/50" />

          {/* Export format */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-300">エクスポート形式</p>
            <div className="flex flex-col gap-2">
              {(["zip", "individual"] as ExportFormat[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
                    format === f
                      ? "border-violet-500/50 bg-violet-500/10 text-violet-200"
                      : "border-slate-700 text-slate-400 hover:border-slate-600"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded-full border",
                      format === f
                        ? "border-violet-500 bg-violet-600"
                        : "border-slate-600"
                    )}
                  >
                    {format === f && (
                      <div className="h-2 w-2 rounded-full bg-white" />
                    )}
                  </div>
                  {f === "zip" ? "ZIPでダウンロード" : "個別ダウンロード"}
                </button>
              ))}
            </div>
          </div>

          {/* Include options */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-300">含めるファイル</p>
            <div className="space-y-2.5">
              <IncludeOption
                icon={<FileVideo className="h-4 w-4" />}
                label="動画ファイル (.mp4)"
                checked={includeVideo}
                onCheckedChange={setIncludeVideo}
              />
              <IncludeOption
                icon={<Image className="h-4 w-4" />}
                label="サムネイル (.jpg)"
                checked={includeThumbnails}
                onCheckedChange={setIncludeThumbnails}
              />
              <IncludeOption
                icon={<FileJson className="h-4 w-4" />}
                label="メタデータ (.json)"
                checked={includeMetadata}
                onCheckedChange={setIncludeMetadata}
              />
              <IncludeOption
                icon={<FileText className="h-4 w-4" />}
                label="字幕ファイル (.srt)"
                checked={includeSubtitles}
                onCheckedChange={setIncludeSubtitles}
              />
            </div>
          </div>

          {/* Naming convention */}
          <div className="rounded-lg bg-slate-800/50 px-3 py-2">
            <p className="text-xs text-slate-500">ファイル命名規則</p>
            <p className="mt-0.5 font-mono text-xs text-slate-300">
              {projectSlug}_clip_[number].mp4
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Preview: {projectSlug}_clip_1.mp4
            </p>
          </div>

          <Separator className="bg-slate-700/50" />

          {/* Estimated size */}
          <p className="text-sm text-slate-400">
            推定サイズ:{" "}
            <span className="font-semibold text-slate-200">
              {estimatedSizeMB > 1000
                ? `${(estimatedSizeMB / 1024).toFixed(1)} GB`
                : `${estimatedSizeMB} MB`}
            </span>
          </p>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="ghost"
            onClick={() => setExportDialogOpen(false)}
            className="text-slate-400 hover:text-slate-50"
            disabled={exportClips.isPending}
          >
            キャンセル
          </Button>
          <Button
            onClick={handleExport}
            disabled={exportClips.isPending || selectedClips.length === 0}
            className="bg-violet-600 text-white hover:bg-violet-700"
            aria-label={`${selectedClips.length}件のクリップをエクスポート`}
            aria-describedby="export-description"
          >
            {exportClips.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                エクスポート中...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                {selectedClips.length}件をエクスポート
              </>
            )}
          </Button>
        </DialogFooter>
        <p id="export-description" className="sr-only">
          選択した{selectedClips.length}件の動画クリップをエクスポート
        </p>
      </DialogContent>
    </Dialog>
  );
}

interface IncludeOptionProps {
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

function IncludeOption({
  icon,
  label,
  checked,
  onCheckedChange,
}: IncludeOptionProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm text-slate-300">
        <span className="text-slate-500">{icon}</span>
        {label}
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="data-[state=checked]:bg-violet-600"
      />
    </div>
  );
}
