import { Queue } from 'bullmq';
import { connection } from './connection';

// キュー定義
export const extractAudioQueue = new Queue('extract-audio', { connection });
export const transcribeQueue = new Queue('transcribe', { connection });
export const analyzeQueue = new Queue('analyze', { connection });
export const generateClipQueue = new Queue('generate-clip', { connection });

// ジョブオプション
export const defaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 5000,
  },
  removeOnComplete: 100,
  removeOnFail: 500,
};

// 型定義
export interface ExtractAudioJob {
  projectId: string;
  sourceUrl: string;
}

export interface TranscribeJob {
  projectId: string;
  audioUrl: string;
}

export interface AnalyzeJob {
  projectId: string;
  transcript: string;
  targetCount: number;
  targetDuration: number;
}

export interface GenerateClipJob {
  projectId: string;
  clipId: string;
  sourceUrl: string;
  startTime: number;
  endTime: number;
  targetRatio: string;
  addSubtitles: boolean;
  subtitleConfig: object;
  transcriptSegments: object[];
}
