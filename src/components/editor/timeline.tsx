"use client";

import { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/stores/editor-store";
import type { Database } from "@/types/database";

type Clip = Database["public"]["Tables"]["clips"]["Row"];

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface TimelineProps {
  className?: string;
}

export function Timeline({ className }: TimelineProps) {
  const { clips, duration, currentTime, setCurrentTime, setSelectedClip, selectedClipId } =
    useEditorStore();

  const timelineRef = useRef<HTMLDivElement>(null);

  // Click on timeline to seek
  const handleTimelineClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = timelineRef.current;
      if (!el || duration === 0) return;
      const rect = el.getBoundingClientRect();
      const ratio = (e.clientX - rect.left) / rect.width;
      const newTime = ratio * duration;
      setCurrentTime(Math.max(0, Math.min(duration, newTime)));
    },
    [duration, setCurrentTime]
  );

  const playheadPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Markers for clips on timeline
  const clipMarkers = clips.map((clip) => ({
    clip,
    left: duration > 0 ? (clip.start_time / duration) * 100 : 0,
    width: duration > 0 ? (clip.duration / duration) * 100 : 0,
  }));

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>タイムライン</span>
        <span>{formatTime(duration)}</span>
      </div>

      {/* Main timeline bar */}
      <div
        ref={timelineRef}
        className="relative h-10 cursor-pointer overflow-hidden rounded-lg bg-slate-800"
        onClick={handleTimelineClick}
        role="slider"
        aria-label="動画タイムライン"
        aria-valuenow={currentTime}
        aria-valuemin={0}
        aria-valuemax={duration}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setCurrentTime(Math.max(0, currentTime - 5));
          if (e.key === "ArrowRight") setCurrentTime(Math.min(duration, currentTime + 5));
        }}
      >
        {/* Background track */}
        <div className="absolute inset-0 bg-slate-700/50" />

        {/* Clip segments */}
        {clipMarkers.map(({ clip, left, width }) => (
          <TimelineClip
            key={clip.id}
            clip={clip}
            left={left}
            width={width}
            isSelected={clip.id === selectedClipId}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedClip(clip.id === selectedClipId ? null : clip.id);
              // Seek to clip start
              setCurrentTime(clip.start_time);
            }}
          />
        ))}

        {/* Playhead */}
        <div
          className="pointer-events-none absolute top-0 z-20 h-full w-0.5 bg-violet-400 shadow-[0_0_6px_2px_rgba(139,92,246,0.5)]"
          style={{ left: `${playheadPercent}%` }}
        >
          <div className="absolute -top-0 left-1/2 -translate-x-1/2 h-0 w-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent border-t-violet-400" />
        </div>

        {/* Time labels */}
        <div className="absolute bottom-1 left-2 text-[10px] text-slate-500 pointer-events-none">
          {formatTime(0)}
        </div>
        {duration > 0 && (
          <div className="absolute bottom-1 right-2 text-[10px] text-slate-500 pointer-events-none">
            {formatTime(duration)}
          </div>
        )}
        {duration > 0 && (
          <div
            className="absolute bottom-1 text-[10px] text-slate-500 pointer-events-none -translate-x-1/2"
            style={{ left: "50%" }}
          >
            {formatTime(duration / 2)}
          </div>
        )}
      </div>

      {/* Clip number markers below timeline */}
      {clipMarkers.length > 0 && (
        <div className="relative h-6">
          {clipMarkers.map(({ clip, left }, index) => (
            <button
              key={clip.id}
              className={cn(
                "absolute -translate-x-1/2 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[10px] font-bold transition-all",
                clip.id === selectedClipId
                  ? "bg-violet-600 text-white scale-110"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              )}
              style={{ left: `${left}%` }}
              onClick={() => {
                setSelectedClip(clip.id === selectedClipId ? null : clip.id);
                setCurrentTime(clip.start_time);
              }}
              title={clip.title}
              aria-label={`クリップ ${index + 1}: ${clip.title}`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface TimelineClipProps {
  clip: Clip;
  left: number;
  width: number;
  isSelected: boolean;
  onClick: (e: React.MouseEvent) => void;
}

function TimelineClip({
  clip,
  left,
  width,
  isSelected,
  onClick,
}: TimelineClipProps) {
  const score = clip.score ?? 0;
  // Color based on score
  const scoreColor =
    score >= 9
      ? "bg-emerald-500/70"
      : score >= 7
        ? "bg-violet-500/70"
        : "bg-amber-500/70";

  return (
    <button
      className={cn(
        "absolute top-0 h-full min-w-[4px] rounded-sm transition-all",
        scoreColor,
        isSelected && "ring-2 ring-white ring-inset opacity-100",
        !isSelected && "opacity-70 hover:opacity-90"
      )}
      style={{
        left: `${left}%`,
        width: `${Math.max(width, 0.5)}%`,
      }}
      onClick={onClick}
      title={`${clip.title} (${formatTime(clip.start_time)} - ${formatTime(clip.end_time)})`}
      aria-label={`クリップ: ${clip.title}`}
    />
  );
}
