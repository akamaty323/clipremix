"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Search, X, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/stores/editor-store";
import type { TranscriptSegment } from "@/stores/editor-store";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface TranscriptViewProps {
  className?: string;
}

export function TranscriptView({ className }: TranscriptViewProps) {
  const { transcript, currentTime, setCurrentTime, showTranscript, setShowTranscript } =
    useEditorStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const activeSegmentRef = useRef<HTMLButtonElement>(null);

  // Find active segment based on currentTime
  const activeSegmentIndex = transcript.findIndex(
    (seg) => currentTime >= seg.start && currentTime < seg.end
  );

  // Auto-scroll to active segment
  useEffect(() => {
    if (activeSegmentRef.current && showTranscript) {
      activeSegmentRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [activeSegmentIndex, showTranscript]);

  // Filter transcript by search query
  const filteredTranscript = searchQuery.trim()
    ? transcript.filter((seg) =>
        seg.text.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : transcript;

  const highlightText = useCallback(
    (text: string) => {
      if (!searchQuery.trim()) return text;
      const regex = new RegExp(`(${searchQuery.trim()})`, "gi");
      return text.replace(regex, '<mark class="bg-violet-500/30 text-violet-200 rounded px-0.5">$1</mark>');
    },
    [searchQuery]
  );

  if (!showTranscript) return null;

  return (
    <div className={cn("flex flex-col", className)}>
      {/* Header */}
      <div className="flex items-center justify-between pb-2">
        <h2 className="text-sm font-semibold text-slate-200">文字起こし</h2>
        <div className="flex items-center gap-1">
          {isSearching ? (
            <div className="flex items-center gap-1">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="文字起こしを検索..."
                className="h-7 w-48 bg-slate-800 border-slate-600 text-slate-50 placeholder-slate-500 text-xs focus:border-violet-500"
                autoFocus
              />
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => {
                  setIsSearching(false);
                  setSearchQuery("");
                }}
                className="text-slate-400 hover:text-slate-50"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => setIsSearching(true)}
              aria-label="文字起こしを検索"
              className="text-slate-400 hover:text-slate-50"
            >
              <Search className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => setShowTranscript(false)}
            aria-label="文字起こしを隠す"
            className="text-slate-400 hover:text-slate-50"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Transcript content */}
      <div className="relative overflow-y-auto rounded-xl border border-slate-700/50 bg-slate-900/50 p-3">
        {transcript.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-slate-500">
              処理が完了すると文字起こしがここに表示されます
            </p>
          </div>
        ) : filteredTranscript.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-slate-500">&ldquo;{searchQuery}&rdquo; の検索結果はありません</p>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredTranscript.map((segment, i) => {
              const isActive =
                !searchQuery &&
                currentTime >= segment.start &&
                currentTime < segment.end;

              return (
                <TranscriptSegmentRow
                  key={segment.id}
                  segment={segment}
                  isActive={isActive}
                  highlightedText={highlightText(segment.text)}
                  onClick={() => setCurrentTime(segment.start)}
                  ref={isActive ? activeSegmentRef : undefined}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

interface TranscriptSegmentRowProps {
  segment: TranscriptSegment;
  isActive: boolean;
  highlightedText: string;
  onClick: () => void;
  ref?: React.Ref<HTMLButtonElement>;
}

const TranscriptSegmentRow = ({
  segment,
  isActive,
  highlightedText,
  onClick,
  ref,
}: TranscriptSegmentRowProps & { ref?: React.Ref<HTMLButtonElement> }) => {
  return (
    <button
      ref={ref}
      className={cn(
        "group flex w-full gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors",
        isActive
          ? "bg-violet-500/20 text-violet-100"
          : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
      )}
      onClick={onClick}
      aria-label={`${formatTime(segment.start)} にジャンプ`}
    >
      <span className="flex-shrink-0 font-mono text-xs text-slate-500 mt-0.5">
        {isActive && (
          <ChevronRight className="inline h-3 w-3 text-violet-400 -ml-1" />
        )}
        {formatTime(segment.start)}
      </span>
      <span
        className="flex-1 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: highlightedText }}
      />
    </button>
  );
};

TranscriptSegmentRow.displayName = "TranscriptSegmentRow";
