"use client";

import { Plus, CheckSquare, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/stores/editor-store";
import { ClipCard } from "@/components/editor/clip-card";

interface ClipListProps {
  projectId: string;
  isLoading?: boolean;
  className?: string;
}

export function ClipList({ projectId, isLoading, className }: ClipListProps) {
  const {
    clips,
    exportSelectedIds,
    setAllExportSelected,
    clearExportSelected,
    setExportDialogOpen,
  } = useEditorStore();

  const allSelected =
    clips.length > 0 && clips.every((c) => exportSelectedIds.has(c.id));
  const someSelected = exportSelectedIds.size > 0;

  const handleToggleAll = () => {
    if (allSelected) {
      clearExportSelected();
    } else {
      setAllExportSelected(clips.map((c) => c.id));
    }
  };

  return (
    <div className={cn("flex flex-col", className)}>
      {/* Header */}
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-slate-200">
            クリップ{" "}
            <span className="font-normal text-slate-400">({clips.length})</span>
          </h2>
          {someSelected && (
            <span className="text-xs text-slate-500">
              {exportSelectedIds.size}件選択中
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Select all toggle */}
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleToggleAll}
            aria-label={allSelected ? "すべて解除" : "すべて選択"}
            title={allSelected ? "すべて解除" : "すべて選択"}
            className="text-slate-400 hover:text-slate-50"
          >
            {allSelected ? (
              <CheckSquare className="h-4 w-4" />
            ) : (
              <Square className="h-4 w-4" />
            )}
          </Button>

          {/* Export button */}
          {someSelected && (
            <Button
              size="sm"
              onClick={() => setExportDialogOpen(true)}
              className="bg-violet-600 text-white hover:bg-violet-700 h-7 text-xs"
            >
              エクスポート {exportSelectedIds.size}
            </Button>
          )}
        </div>
      </div>

      {/* Clip list */}
      <div className="flex flex-col gap-2 overflow-y-auto">
        {isLoading ? (
          // Skeleton loading
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-3 rounded-xl border border-slate-700/50 bg-slate-800/50 p-3">
              <Skeleton className="h-4 w-4 rounded bg-slate-700" />
              <Skeleton className="h-16 w-10 rounded-md bg-slate-700" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4 rounded bg-slate-700" />
                <Skeleton className="h-3 w-1/2 rounded bg-slate-700" />
                <Skeleton className="h-3 w-1/3 rounded bg-slate-700" />
              </div>
            </div>
          ))
        ) : clips.length === 0 ? (
          <EmptyClipList />
        ) : (
          clips.map((clip, index) => (
            <ClipCard
              key={clip.id}
              clip={clip}
              index={index}
              projectId={projectId}
            />
          ))
        )}
      </div>
    </div>
  );
}

function EmptyClipList() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-800">
        <Plus className="h-6 w-6 text-slate-500" />
      </div>
      <p className="text-sm font-medium text-slate-400">クリップがありません</p>
      <p className="mt-1 text-xs text-slate-500">
        処理が完了するとクリップがここに表示されます
      </p>
    </div>
  );
}
