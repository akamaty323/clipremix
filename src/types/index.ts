export type { Database } from "./database";

export type SourceType = "upload" | "youtube" | "url";
export type ProjectStatus =
  | "pending"
  | "uploading"
  | "processing"
  | "completed"
  | "failed";
export type ClipStatus = "pending" | "processing" | "completed" | "failed";
export type AspectRatio = "16:9" | "9:16" | "1:1";
export type Plan = "free" | "pro" | "business" | "enterprise";

export interface ClipSuggestion {
  startTime: number;
  endTime: number;
  title: string;
  hook: string;
  reason: string;
  score: number;
  hashtags: string[];
  keywords: string[];
}

export interface SubtitleStyle {
  fontSize: number;
  fontColor: string;
  backgroundColor: string;
  position: "bottom" | "top" | "middle";
}
