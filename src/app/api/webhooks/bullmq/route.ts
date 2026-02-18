import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';
import { createHmac, timingSafeEqual } from 'crypto';

// Webhook処理にはService Role Keyが必要（RLSをバイパス）
const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// BullMQ進捗webhookのペイロード型
interface BullMQWebhookPayload {
  event:
    | 'job.active'
    | 'job.completed'
    | 'job.failed'
    | 'job.progress'
    | 'job.stalled';
  queue: string;
  job_id: string;
  job_name: string;
  data: Record<string, unknown>;
  progress?: number;
  result?: Record<string, unknown>;
  error?: string;
  timestamp: string;
}

// POST /api/webhooks/bullmq - BullMQ進捗webhook
export async function POST(request: NextRequest) {
  // webhook署名の検証
  const signature = request.headers.get('x-bullmq-signature');
  const webhookSecret = process.env.BULLMQ_WEBHOOK_SECRET;

  if (webhookSecret) {
    if (!signature) {
      return NextResponse.json(
        { error: 'Missing x-bullmq-signature header' },
        { status: 401 }
      );
    }

    const body = await request.text();
    const isValid = verifySignature(body, signature, webhookSecret);

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    const payload = JSON.parse(body) as BullMQWebhookPayload;
    await handleBullMQEvent(payload);
  } else {
    // シークレット未設定の場合はそのまま処理（開発環境）
    const payload = (await request.json()) as BullMQWebhookPayload;
    await handleBullMQEvent(payload);
  }

  return NextResponse.json({ received: true });
}

async function handleBullMQEvent(payload: BullMQWebhookPayload): Promise<void> {
  const { event, queue, data } = payload;

  console.log(`BullMQ webhook: ${event} on queue=${queue}`, {
    job_id: payload.job_id,
    job_name: payload.job_name,
  });

  switch (event) {
    case 'job.active':
      await handleJobActive(queue, data);
      break;

    case 'job.progress':
      await handleJobProgress(queue, data, payload.progress ?? 0);
      break;

    case 'job.completed':
      await handleJobCompleted(queue, data, payload.result ?? {});
      break;

    case 'job.failed':
      await handleJobFailed(queue, data, payload.error ?? 'Unknown error');
      break;

    case 'job.stalled':
      await handleJobFailed(queue, data, 'Job stalled');
      break;

    default:
      console.log(`Unhandled BullMQ event: ${event}`);
  }
}

async function handleJobActive(
  queue: string,
  data: Record<string, unknown>
): Promise<void> {
  const projectId = data.projectId as string;
  if (!projectId) return;

  const statusMap: Record<string, string> = {
    'extract-audio': 'processing',
    transcribe: 'processing',
    analyze: 'processing',
    'generate-clip': 'processing',
  };

  const status = statusMap[queue];
  if (status) {
    await supabase
      .from('projects')
      .update({ status: status as Database['public']['Tables']['projects']['Row']['status'] })
      .eq('id', projectId);
  }
}

async function handleJobProgress(
  queue: string,
  data: Record<string, unknown>,
  progress: number
): Promise<void> {
  // クリップ生成の進捗はclipsテーブルを更新
  if (queue === 'generate-clip') {
    const clipId = data.clipId as string;
    if (!clipId) return;

    // 進捗はDBに専用カラムがないのでログのみ
    console.log(`Clip ${clipId} generation progress: ${progress}%`);
  }
}

async function handleJobCompleted(
  queue: string,
  data: Record<string, unknown>,
  result: Record<string, unknown>
): Promise<void> {
  const projectId = data.projectId as string;
  if (!projectId) return;

  switch (queue) {
    case 'extract-audio': {
      // 音声抽出完了 -> プロジェクトステータスは変えずに次のジョブを待つ
      console.log(`Audio extraction completed for project ${projectId}`);
      break;
    }

    case 'transcribe': {
      // 文字起こし完了 -> transcriptを保存
      const transcript = result.transcript as string | undefined;
      if (transcript) {
        await supabase
          .from('projects')
          .update({ transcript })
          .eq('id', projectId);
      }
      console.log(`Transcription completed for project ${projectId}`);
      break;
    }

    case 'analyze': {
      // AI分析完了 -> クリップが作成されているはず
      console.log(`Analysis completed for project ${projectId}`);
      break;
    }

    case 'generate-clip': {
      // クリップ生成完了 -> 全クリップ完了チェック
      const clipId = data.clipId as string;
      if (clipId) {
        await supabase
          .from('clips')
          .update({ status: 'completed' })
          .eq('id', clipId);
      }
      await checkAndCompleteProject(projectId);
      break;
    }
  }
}

async function handleJobFailed(
  queue: string,
  data: Record<string, unknown>,
  errorMessage: string
): Promise<void> {
  const projectId = data.projectId as string;
  if (!projectId) return;

  if (queue === 'generate-clip') {
    // 個別クリップの失敗
    const clipId = data.clipId as string;
    if (clipId) {
      await supabase
        .from('clips')
        .update({ status: 'failed' })
        .eq('id', clipId);
    }
    // プロジェクト全体を失敗にするかどうかは要件次第
    // ここでは個別クリップのみ失敗にする
    return;
  }

  // 音声抽出・文字起こし・分析の失敗はプロジェクト全体を失敗に
  await supabase
    .from('projects')
    .update({
      status: 'failed',
      error_message: `${queue} failed: ${errorMessage}`,
    })
    .eq('id', projectId);

  console.error(
    `Job failed on queue=${queue} for project ${projectId}: ${errorMessage}`
  );
}

async function checkAndCompleteProject(projectId: string): Promise<void> {
  const { data: clips } = await supabase
    .from('clips')
    .select('status')
    .eq('project_id', projectId);

  if (!clips || clips.length === 0) return;

  const allDone = clips.every(
    (c) => c.status === 'completed' || c.status === 'failed'
  );
  const allCompleted = clips.every((c) => c.status === 'completed');

  if (allDone) {
    await supabase
      .from('projects')
      .update({
        status: allCompleted ? 'completed' : 'failed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', projectId);

    console.log(
      `Project ${projectId} ${allCompleted ? 'completed' : 'failed'}`
    );
  }
}

/**
 * HMAC-SHA256署名の検証
 */
function verifySignature(
  body: string,
  signature: string,
  secret: string
): boolean {
  try {
    const expected = createHmac('sha256', secret)
      .update(body, 'utf8')
      .digest('hex');
    const expectedBuffer = Buffer.from(`sha256=${expected}`, 'utf8');
    const signatureBuffer = Buffer.from(signature, 'utf8');

    if (expectedBuffer.length !== signatureBuffer.length) return false;
    return timingSafeEqual(expectedBuffer, signatureBuffer);
  } catch {
    return false;
  }
}
