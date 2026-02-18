"use client";

import { useRef, useEffect, useCallback } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/stores/editor-store";

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface VideoPlayerProps {
  src: string | null;
  className?: string;
}

export function VideoPlayer({ src, className }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const {
    currentTime,
    setCurrentTime,
    isPlaying,
    setIsPlaying,
    duration,
    setDuration,
  } = useEditorStore();

  const volumeRef = useRef(1);
  const isMutedRef = useRef(false);

  // Sync video playback state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  }, [isPlaying, setIsPlaying]);

  // Sync seek when currentTime is set externally
  const lastExternalSeek = useRef<number | null>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Only seek if the diff is meaningful (not from timeupdate)
    if (
      lastExternalSeek.current !== currentTime &&
      Math.abs(video.currentTime - currentTime) > 0.5
    ) {
      video.currentTime = currentTime;
      lastExternalSeek.current = currentTime;
    }
  }, [currentTime]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
  }, [setCurrentTime]);

  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration);
  }, [setDuration]);

  const handleEnded = useCallback(() => {
    setIsPlaying(false);
  }, [setIsPlaying]);

  const handleSeek = useCallback(
    (value: number[]) => {
      const video = videoRef.current;
      if (!video) return;
      const time = value[0];
      video.currentTime = time;
      setCurrentTime(time);
      lastExternalSeek.current = time;
    },
    [setCurrentTime]
  );

  const handleSkipBack = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const newTime = Math.max(0, video.currentTime - 5);
    video.currentTime = newTime;
    setCurrentTime(newTime);
  }, [setCurrentTime]);

  const handleSkipForward = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const newTime = Math.min(duration, video.currentTime + 5);
    video.currentTime = newTime;
    setCurrentTime(newTime);
  }, [duration, setCurrentTime]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    isMutedRef.current = !isMutedRef.current;
    video.muted = isMutedRef.current;
  }, []);

  const handleVolumeChange = useCallback((value: number[]) => {
    const video = videoRef.current;
    if (!video) return;
    volumeRef.current = value[0];
    video.volume = value[0];
    isMutedRef.current = value[0] === 0;
    video.muted = isMutedRef.current;
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't handle if focused in input
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      switch (e.key) {
        case " ":
          e.preventDefault();
          setIsPlaying(!isPlaying);
          break;
        case "ArrowLeft":
          e.preventDefault();
          {
            const video = videoRef.current;
            if (!video) return;
            const delta = e.shiftKey ? 1 : 5;
            const newTime = Math.max(0, video.currentTime - delta);
            video.currentTime = newTime;
            setCurrentTime(newTime);
          }
          break;
        case "ArrowRight":
          e.preventDefault();
          {
            const video = videoRef.current;
            if (!video) return;
            const delta = e.shiftKey ? 1 : 5;
            const newTime = Math.min(duration, video.currentTime + delta);
            video.currentTime = newTime;
            setCurrentTime(newTime);
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, duration, setIsPlaying, setCurrentTime]);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* Video element */}
      <div className="relative aspect-[9/16] w-full max-w-[240px] mx-auto overflow-hidden rounded-xl bg-slate-900 shadow-lg">
        {src ? (
          <video
            ref={videoRef}
            className="h-full w-full object-contain"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={handleEnded}
            aria-label="クリッププレビュー"
            playsInline
          >
            <source src={src} type="video/mp4" />
          </video>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="text-center text-slate-500">
              <div className="mb-2 text-4xl">
                <svg
                  className="mx-auto h-12 w-12"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M15 10l4.553-2.276A1 1 0 0121 8.723v6.554a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <p className="text-xs">クリップを選択してプレビュー</p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-2">
        {/* Seek bar */}
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="w-10 text-right">{formatTime(currentTime)}</span>
          <Slider
            value={[currentTime]}
            min={0}
            max={duration || 1}
            step={0.1}
            onValueChange={handleSeek}
            className="flex-1"
            aria-label="シークバー"
          />
          <span className="w-10">{formatTime(duration)}</span>
        </div>

        {/* Playback buttons */}
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleSkipBack}
            aria-label="5秒戻る"
            className="text-slate-400 hover:text-slate-50"
          >
            <SkipBack className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? "一時停止" : "再生"}
            className="h-10 w-10 rounded-full bg-violet-600 text-white hover:bg-violet-700"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5 translate-x-0.5" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleSkipForward}
            aria-label="5秒進む"
            className="text-slate-400 hover:text-slate-50"
          >
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>

        {/* Volume */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={toggleMute}
            aria-label={isMutedRef.current ? "ミュート解除" : "ミュート"}
            className="text-slate-400 hover:text-slate-50"
          >
            {isMutedRef.current ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </Button>
          <Slider
            defaultValue={[1]}
            min={0}
            max={1}
            step={0.05}
            onValueChange={handleVolumeChange}
            className="w-20"
            aria-label="音量"
          />
        </div>
      </div>
    </div>
  );
}
