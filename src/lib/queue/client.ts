/**
 * BullMQ キュークライアント（Next.js API Routes 用）
 *
 * worker/queues.ts はworkerプロセス用のため tsconfig から除外されている。
 * このファイルはNext.js側からキューにジョブを投入するためのラッパー。
 *
 * ioredisのバージョン競合を避けるため、URLベースの接続オプションを使用。
 */
import { Queue, type ConnectionOptions } from 'bullmq';

// BullMQのConnectionOptionsはURLを直接受け付ける
function getConnectionOptions(): ConnectionOptions {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? 'redis://localhost:6379';
  // URLパースしてhost/portに変換
  try {
    const parsed = new URL(url);
    return {
      host: parsed.hostname,
      port: parseInt(parsed.port || '6379', 10),
      password: parsed.password || undefined,
      tls: parsed.protocol === 'rediss:' ? {} : undefined,
    };
  } catch {
    return {
      host: 'localhost',
      port: 6379,
    };
  }
}

const connectionOptions = getConnectionOptions();

// ジョブオプション
export const defaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 5000,
  },
  removeOnComplete: 100,
  removeOnFail: 500,
};

// キューインスタンス（lazy initialization）
let _extractAudioQueue: Queue | null = null;
let _generateClipQueue: Queue | null = null;

export function getExtractAudioQueue(): Queue {
  if (!_extractAudioQueue) {
    _extractAudioQueue = new Queue('extract-audio', {
      connection: connectionOptions,
    });
  }
  return _extractAudioQueue;
}

export function getGenerateClipQueue(): Queue {
  if (!_generateClipQueue) {
    _generateClipQueue = new Queue('generate-clip', {
      connection: connectionOptions,
    });
  }
  return _generateClipQueue;
}

// ジョブデータ型
export interface ExtractAudioJobData {
  projectId: string;
  sourceUrl: string;
}

export interface GenerateClipJobData {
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
