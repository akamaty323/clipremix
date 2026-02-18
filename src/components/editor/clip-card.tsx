"use client";

import { useState, useCallback } from "react";
import {
  Pencil,
  Trash2,
  Star,
  Clock,
  Hash,
  ChevronDown,
  ChevronUp,
  X,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/stores/editor-store";
import { useUpdateClip, useDeleteClip } from "@/hooks/use-clips";
import type { Database } from "@/types/database";

type Clip = Database["public"]["Tables"]["clips"]["Row"];

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return null;
  const color =
    score >= 9
      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
      : score >= 7
        ? "bg-violet-500/20 text-violet-400 border-violet-500/30"
        : "bg-amber-500/20 text-amber-400 border-amber-500/30";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium",
        color
      )}
    >
      <Star className="h-2.5 w-2.5" />
      {score}/10
    </span>
  );
}

interface ClipCardProps {
  clip: Clip;
  index: number;
  projectId: string;
}

export function ClipCard({ clip, index, projectId }: ClipCardProps) {
  const {
    selectedClipId,
    setSelectedClip,
    setCurrentTime,
    exportSelectedIds,
    toggleExportSelected,
    editingClipId,
    setEditingClip,
  } = useEditorStore();

  const isSelected = clip.id === selectedClipId;
  const isExportSelected = exportSelectedIds.has(clip.id);
  const isEditing = clip.id === editingClipId;

  const updateClip = useUpdateClip(projectId);
  const deleteClip = useDeleteClip(projectId);

  const handleClick = useCallback(() => {
    setSelectedClip(clip.id);
    setCurrentTime(clip.start_time);
  }, [clip.id, clip.start_time, setSelectedClip, setCurrentTime]);

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (confirm(`クリップ「${clip.title}」を削除しますか？`)) {
        deleteClip.mutate(clip.id);
      }
    },
    [clip.id, clip.title, deleteClip]
  );

  return (
    <>
      <div
        className={cn(
          "group relative flex cursor-pointer gap-3 rounded-xl border p-3 transition-all",
          isSelected
            ? "border-violet-500/50 bg-violet-500/10"
            : "border-slate-700/50 bg-slate-800/50 hover:border-slate-600 hover:bg-slate-800"
        )}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && handleClick()}
        aria-selected={isSelected}
        aria-label={`クリップ ${index + 1}: ${clip.title}`}
      >
        {/* Export checkbox */}
        <div className="flex items-start pt-1" onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={isExportSelected}
            onCheckedChange={() => toggleExportSelected(clip.id)}
            aria-label={`クリップ ${index + 1} をエクスポートに含める`}
            className="border-slate-600 data-[state=checked]:bg-violet-600 data-[state=checked]:border-violet-600"
          />
        </div>

        {/* Thumbnail */}
        <div className="flex-shrink-0">
          {clip.thumbnail_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={clip.thumbnail_url}
              alt={clip.title}
              className="h-16 w-10 rounded-md object-cover"
            />
          ) : (
            <div className="h-16 w-10 rounded-md bg-slate-700 flex items-center justify-center">
              <span className="text-xl font-bold text-slate-500">{index + 1}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-sm font-medium text-slate-100">
              {index + 1}. {clip.title}
            </p>
            <ScoreBadge score={clip.score} />
          </div>

          <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatTime(clip.start_time)} - {formatTime(clip.end_time)}
            </span>
            <span className="text-slate-500">{clip.duration}s</span>
          </div>

          {clip.hook && (
            <p className="mt-1 truncate text-xs text-slate-500 italic">
              &ldquo;{clip.hook}&rdquo;
            </p>
          )}

          {clip.hashtags && clip.hashtags.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {clip.hashtags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-0.5 rounded bg-slate-700/80 px-1.5 py-0.5 text-[10px] text-slate-400"
                >
                  <Hash className="h-2.5 w-2.5" />
                  {tag.replace(/^#/, "")}
                </span>
              ))}
              {clip.hashtags.length > 3 && (
                <span className="text-[10px] text-slate-500">
                  +{clip.hashtags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div
          className="flex flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => setEditingClip(clip.id)}
            aria-label="クリップを編集"
            className="text-slate-400 hover:text-slate-50 hover:bg-slate-700"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleDelete}
            aria-label="クリップを削除"
            className="text-slate-400 hover:text-red-400 hover:bg-red-900/20"
            disabled={deleteClip.isPending}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Edit Modal */}
      <ClipEditDialog
        clip={clip}
        projectId={projectId}
        open={isEditing}
        onClose={() => setEditingClip(null)}
      />
    </>
  );
}

interface ClipEditDialogProps {
  clip: Clip;
  projectId: string;
  open: boolean;
  onClose: () => void;
}

function ClipEditDialog({ clip, projectId, open, onClose }: ClipEditDialogProps) {
  const [title, setTitle] = useState(clip.title);
  const [hook, setHook] = useState(clip.hook ?? "");
  const [startTime, setStartTime] = useState(clip.start_time);
  const [endTime, setEndTime] = useState(clip.end_time);
  const [hashtags, setHashtags] = useState<string[]>(clip.hashtags ?? []);
  const [newHashtag, setNewHashtag] = useState("");
  const [showTimeEdit, setShowTimeEdit] = useState(false);

  const { duration } = useEditorStore();
  const updateClip = useUpdateClip(projectId);

  const clipDuration = endTime - startTime;

  const handleSave = useCallback(async () => {
    await updateClip.mutateAsync({
      id: clip.id,
      updates: {
        title,
        hook: hook || null,
        start_time: startTime,
        end_time: endTime,
        duration: endTime - startTime,
        hashtags,
      },
    });
    onClose();
  }, [clip.id, title, hook, startTime, endTime, hashtags, updateClip, onClose]);

  const handleAddHashtag = () => {
    const tag = newHashtag.trim().replace(/^#/, "");
    if (tag && !hashtags.includes(tag)) {
      setHashtags([...hashtags, tag]);
    }
    setNewHashtag("");
  };

  const handleRemoveHashtag = (tag: string) => {
    setHashtags(hashtags.filter((t) => t !== tag));
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg bg-slate-900 border-slate-700 text-slate-50">
        <DialogHeader>
          <DialogTitle className="text-slate-50">クリップを編集</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Score */}
          {clip.score !== null && (
            <div className="flex items-center justify-between rounded-lg bg-slate-800 px-3 py-2">
              <div>
                <p className="text-xs font-medium text-slate-300">AI分析</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  高いエンゲージメント効果が見込まれます
                </p>
              </div>
              <ScoreBadge score={clip.score} />
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">タイトル</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-slate-800 border-slate-600 text-slate-50 placeholder-slate-500 focus:border-violet-500 focus:ring-violet-500/20"
              placeholder="クリップのタイトル..."
            />
          </div>

          {/* Hook */}
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">フック（冒頭テキスト）</Label>
            <Textarea
              value={hook}
              onChange={(e) => setHook(e.target.value)}
              className="resize-none bg-slate-800 border-slate-600 text-slate-50 placeholder-slate-500 focus:border-violet-500 focus:ring-violet-500/20"
              placeholder="冒頭のフックテキスト..."
              rows={2}
            />
          </div>

          {/* Time Range */}
          <div className="space-y-2">
            <button
              className="flex w-full items-center justify-between text-xs font-medium text-slate-300"
              onClick={() => setShowTimeEdit(!showTimeEdit)}
            >
              <span>
                時間範囲: {formatTime(startTime)} - {formatTime(endTime)}{" "}
                <span className="text-slate-500">({clipDuration.toFixed(0)}秒)</span>
              </span>
              {showTimeEdit ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {showTimeEdit && (
              <div className="space-y-3 rounded-lg bg-slate-800 p-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>開始: {formatTime(startTime)}</span>
                    <span>終了: {formatTime(endTime)}</span>
                  </div>
                  <Slider
                    value={[startTime, endTime]}
                    min={0}
                    max={duration || clip.end_time * 1.5}
                    step={0.5}
                    onValueChange={([start, end]) => {
                      if (end > start) {
                        setStartTime(start);
                        setEndTime(end);
                      }
                    }}
                    className="mt-2"
                    aria-label="Time range"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs text-slate-400">開始（秒）</Label>
                    <Input
                      type="number"
                      value={startTime}
                      min={0}
                      max={endTime - 1}
                      step={0.5}
                      onChange={(e) => setStartTime(Number(e.target.value))}
                      className="bg-slate-700 border-slate-600 text-slate-50 text-sm h-8"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-slate-400">終了（秒）</Label>
                    <Input
                      type="number"
                      value={endTime}
                      min={startTime + 1}
                      step={0.5}
                      onChange={(e) => setEndTime(Number(e.target.value))}
                      className="bg-slate-700 border-slate-600 text-slate-50 text-sm h-8"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Hashtags */}
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">ハッシュタグ</Label>
            <div className="flex flex-wrap gap-1.5">
              {hashtags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 border border-violet-500/30 px-2.5 py-0.5 text-xs text-violet-300"
                >
                  #{tag}
                  <button
                    onClick={() => handleRemoveHashtag(tag)}
                    className="ml-0.5 hover:text-red-400 transition-colors"
                    aria-label={`#${tag} を削除`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <div className="flex gap-1">
                <Input
                  value={newHashtag}
                  onChange={(e) => setNewHashtag(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddHashtag()}
                  placeholder="+ タグを追加"
                  className="h-6 w-24 bg-slate-800 border-slate-600 text-slate-50 placeholder-slate-600 text-xs px-2"
                />
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleAddHashtag}
                  className="text-slate-400 hover:text-slate-50"
                >
                  <Hash className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="ghost"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-50"
          >
            キャンセル
          </Button>
          <Button
            onClick={handleSave}
            disabled={updateClip.isPending || !title.trim()}
            className="bg-violet-600 text-white hover:bg-violet-700"
          >
            <Save className="mr-2 h-4 w-4" />
            {updateClip.isPending ? "保存中..." : "変更を保存"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Need to add Checkbox to UI components
// This is a minimal inline checkbox using shadcn pattern
function Checkbox({
  checked,
  onCheckedChange,
  className,
  "aria-label": ariaLabel,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <button
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
        checked
          ? "bg-violet-600 border-violet-600"
          : "border-slate-600 bg-transparent hover:border-slate-400",
        className
      )}
    >
      {checked && (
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
    </button>
  );
}
