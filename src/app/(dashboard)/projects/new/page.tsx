"use client";

import { useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Upload,
  Youtube,
  Link as LinkIcon,
  ChevronRight,
  CheckCircle2,
  Film,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useCreateProject } from "@/hooks/use-projects";
import type { SourceType, AspectRatio } from "@/types";

// Step indicator
interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-2">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isCurrent = index === currentStep;
        return (
          <div key={step} className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                  isCompleted
                    ? "bg-violet-600 text-white"
                    : isCurrent
                    ? "border-2 border-violet-600 text-violet-400"
                    : "border-2 border-slate-600 text-slate-500"
                )}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  index + 1
                )}
              </div>
              <span
                className={cn(
                  "text-sm font-medium",
                  isCurrent ? "text-slate-100" : "text-slate-500"
                )}
              >
                {step}
              </span>
            </div>
            {index < steps.length - 1 && (
              <ChevronRight className="h-4 w-4 text-slate-600" />
            )}
          </div>
        );
      })}
    </div>
  );
}

// Source type selector
interface SourceTypeSelectorProps {
  value: SourceType;
  onChange: (type: SourceType) => void;
}

function SourceTypeSelector({ value, onChange }: SourceTypeSelectorProps) {
  const options: { type: SourceType; label: string; icon: React.ElementType; description: string }[] = [
    {
      type: "upload",
      label: "ファイルをアップロード",
      icon: Upload,
      description: "MP4, MOV, WebM",
    },
    {
      type: "youtube",
      label: "YouTube URL",
      icon: Youtube,
      description: "YouTube リンクを貼り付け",
    },
    {
      type: "url",
      label: "動画 URL",
      icon: LinkIcon,
      description: "直接リンクを指定",
    },
  ];

  return (
    <div className="flex gap-2 flex-wrap">
      {options.map(({ type, label, icon: Icon, description }) => (
        <button
          key={type}
          type="button"
          onClick={() => onChange(type)}
          className={cn(
            "flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors",
            value === type
              ? "border-violet-500 bg-violet-600/20 text-violet-300"
              : "border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200"
          )}
        >
          <Icon className="h-4 w-4" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

// Dropzone
interface DropzoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
}

function Dropzone({ onFileSelect, selectedFile }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFileSelect(file);
    },
    [onFileSelect]
  );

  return (
    <label
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors",
        isDragging
          ? "border-violet-500 bg-violet-600/10"
          : selectedFile
          ? "border-emerald-500 bg-emerald-900/10"
          : "border-slate-600 bg-slate-800/50 hover:border-slate-500"
      )}
    >
      <input
        type="file"
        accept="video/mp4,video/mov,video/webm,video/quicktime"
        className="sr-only"
        onChange={handleFileInputChange}
      />
      {selectedFile ? (
        <>
          <CheckCircle2 className="mb-3 h-10 w-10 text-emerald-400" />
          <p className="text-sm font-medium text-slate-100">{selectedFile.name}</p>
          <p className="mt-1 text-xs text-slate-400">
            {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
          </p>
          <p className="mt-2 text-xs text-emerald-400">クリックしてファイルを変更</p>
        </>
      ) : (
        <>
          <Film className="mb-3 h-10 w-10 text-slate-500" />
          <p className="text-sm font-medium text-slate-300">
            ここに動画をドロップ
          </p>
          <p className="mt-1 text-xs text-slate-500">またはクリックして選択</p>
          <div className="mt-4 flex gap-3 text-xs text-slate-500">
            <span>対応形式: MP4, MOV, WebM</span>
            <span>•</span>
            <span>最大: 2時間・2GB</span>
          </div>
        </>
      )}
    </label>
  );
}

// Clip settings (step 2)
interface ClipSettings {
  title: string;
  targetCount: number;
  targetDuration: number;
  targetRatio: AspectRatio;
  addSubtitles: boolean;
}

interface ClipSettingsFormProps {
  settings: ClipSettings;
  onChange: (settings: Partial<ClipSettings>) => void;
}

function ClipSettingsForm({ settings, onChange }: ClipSettingsFormProps) {
  const countOptions = [3, 5, 10] as const;
  const durationOptions = [
    { label: "30s", value: 30 },
    { label: "60s", value: 60 },
    { label: "90s", value: 90 },
  ];
  const ratioOptions: { label: string; value: AspectRatio }[] = [
    { label: "9:16", value: "9:16" },
    { label: "16:9", value: "16:9" },
    { label: "1:1", value: "1:1" },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-200">
          プロジェクト名
        </label>
        <input
          type="text"
          value={settings.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="マイ動画プロジェクト"
          className="h-10 w-full rounded-md border border-slate-700 bg-slate-800 px-3 text-sm text-slate-100 placeholder-slate-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
        />
      </div>

      {/* Number of clips */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-200">
          クリップ数
        </label>
        <div className="flex gap-2">
          {countOptions.map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => onChange({ targetCount: count })}
              className={cn(
                "flex h-9 w-16 items-center justify-center rounded-md border text-sm font-medium transition-colors",
                settings.targetCount === count
                  ? "border-violet-500 bg-violet-600/20 text-violet-300"
                  : "border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200"
              )}
            >
              {count}
            </button>
          ))}
        </div>
      </div>

      {/* Clip duration */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-200">
          クリップの長さ
        </label>
        <div className="flex gap-2">
          {durationOptions.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              onClick={() => onChange({ targetDuration: value })}
              className={cn(
                "flex h-9 w-16 items-center justify-center rounded-md border text-sm font-medium transition-colors",
                settings.targetDuration === value
                  ? "border-violet-500 bg-violet-600/20 text-violet-300"
                  : "border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Aspect ratio */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-200">
          アスペクト比
        </label>
        <div className="flex gap-2">
          {ratioOptions.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              onClick={() => onChange({ targetRatio: value })}
              className={cn(
                "flex h-9 w-20 items-center justify-center rounded-md border text-sm font-medium transition-colors",
                settings.targetRatio === value
                  ? "border-violet-500 bg-violet-600/20 text-violet-300"
                  : "border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Subtitles */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={settings.addSubtitles}
          onClick={() => onChange({ addSubtitles: !settings.addSubtitles })}
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded border transition-colors",
            settings.addSubtitles
              ? "border-violet-500 bg-violet-600"
              : "border-slate-600 bg-slate-800"
          )}
        >
          {settings.addSubtitles && (
            <CheckCircle2 className="h-3 w-3 text-white" />
          )}
        </button>
        <label className="text-sm text-slate-200">
          字幕を追加
          <span className="ml-2 text-xs text-slate-500">
            （自動生成キャプション）
          </span>
        </label>
      </div>
    </div>
  );
}

// Main component
const STEPS = ["アップロード", "設定", "処理"];

function NewProjectPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSource = (searchParams.get("source") as SourceType) ?? "upload";

  const [currentStep, setCurrentStep] = useState(0);
  const [sourceType, setSourceType] = useState<SourceType>(initialSource);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [clipSettings, setClipSettings] = useState<ClipSettings>({
    title: "",
    targetCount: 5,
    targetDuration: 60,
    targetRatio: "9:16",
    addSubtitles: true,
  });

  const createProject = useCreateProject();

  function handleNext() {
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  }

  function handleBack() {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  }

  async function handleSubmit() {
    try {
      const project = await createProject.mutateAsync({
        title: clipSettings.title || "無題のプロジェクト",
        source_type: sourceType,
        source_url: sourceType !== "upload" ? sourceUrl : null,
        target_count: clipSettings.targetCount,
        target_duration: clipSettings.targetDuration,
        target_ratio: clipSettings.targetRatio,
        add_subtitles: clipSettings.addSubtitles,
      });
      router.push(`/projects/${project.id}`);
    } catch {
      // Error handling
    }
  }

  const canProceedStep0 =
    sourceType === "upload" ? !!selectedFile : !!sourceUrl;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-50">新規プロジェクト</h1>
        <p className="mt-1 text-sm text-slate-400">
          動画をアップロードしてクリップの設定を行ってください
        </p>
      </div>

      {/* Step indicator */}
      <Card className="border-slate-700 bg-slate-800">
        <CardContent className="px-6 py-4">
          <StepIndicator steps={STEPS} currentStep={currentStep} />
        </CardContent>
      </Card>

      {/* Step content */}
      <Card className="border-slate-700 bg-slate-800">
        <CardContent className="p-6">
          {/* Step 0: Upload */}
          {currentStep === 0 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-slate-100">ソース</h2>

              <SourceTypeSelector value={sourceType} onChange={setSourceType} />

              {sourceType === "upload" ? (
                <Dropzone
                  onFileSelect={setSelectedFile}
                  selectedFile={selectedFile}
                />
              ) : (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    {sourceType === "youtube" ? "YouTube URL" : "動画 URL"}
                  </label>
                  <input
                    type="url"
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    placeholder={
                      sourceType === "youtube"
                        ? "https://www.youtube.com/watch?v=..."
                        : "https://example.com/video.mp4"
                    }
                    className="h-10 w-full rounded-md border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 placeholder-slate-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  />
                </div>
              )}
            </div>
          )}

          {/* Step 1: Configure */}
          {currentStep === 1 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-slate-100">
                設定
              </h2>
              <ClipSettingsForm
                settings={clipSettings}
                onChange={(updates) =>
                  setClipSettings((prev) => ({ ...prev, ...updates }))
                }
              />
            </div>
          )}

          {/* Step 2: Process */}
          {currentStep === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-slate-100">
                処理の確認
              </h2>
              <div className="rounded-lg border border-slate-700 bg-slate-900 p-5 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">ソース</span>
                  <span className="text-slate-200 font-medium capitalize">{sourceType}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">プロジェクト名</span>
                  <span className="text-slate-200 font-medium">
                    {clipSettings.title || "無題のプロジェクト"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">クリップ数</span>
                  <span className="text-slate-200 font-medium">
                    {clipSettings.targetCount} クリップ
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">クリップの長さ</span>
                  <span className="text-slate-200 font-medium">
                    各 {clipSettings.targetDuration} 秒
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">アスペクト比</span>
                  <span className="text-slate-200 font-medium">
                    {clipSettings.targetRatio}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">字幕</span>
                  <span className="text-slate-200 font-medium">
                    {clipSettings.addSubtitles ? "あり" : "なし"}
                  </span>
                </div>
              </div>
              <p className="text-sm text-slate-400">
                処理には約5〜10分かかります。このページを閉じても、完了時に通知をお送りします。
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-slate-50"
          onClick={currentStep === 0 ? () => router.back() : handleBack}
        >
          {currentStep === 0 ? "キャンセル" : "戻る"}
        </Button>

        {currentStep < STEPS.length - 1 ? (
          <Button
            className="bg-violet-600 text-white hover:bg-violet-700"
            onClick={handleNext}
            disabled={currentStep === 0 && !canProceedStep0}
          >
            次へ
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button
            className="bg-violet-600 text-white hover:bg-violet-700"
            onClick={handleSubmit}
            disabled={createProject.isPending}
          >
            {createProject.isPending ? "開始中..." : "処理を開始"}
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

export default function NewProjectPage() {
  return (
    <Suspense fallback={<div className="text-slate-400">読み込み中...</div>}>
      <NewProjectPageContent />
    </Suspense>
  );
}
