import { Job } from 'bullmq';
import { createClient } from '@supabase/supabase-js';
import { transcribeAudio } from '../services/whisper';
import { analyzeQueue, defaultJobOptions } from '../queues';
import type { TranscribeJob, AnalyzeJob } from '../queues';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function processTranscribe(job: Job<TranscribeJob>) {
  const { projectId, audioUrl } = job.data;

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'transcribe-'));
  const audioPath = path.join(tempDir, 'audio.mp3');

  try {
    // 音声ダウンロード
    await job.updateProgress(10);
    const response = await fetch(audioUrl);
    if (!response.ok) {
      throw new Error(`Failed to download audio: ${response.statusText}`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(audioPath, buffer);

    // Whisper で文字起こし
    await job.updateProgress(20);
    const transcript = await transcribeAudio(audioPath);

    // DB に文字起こし保存
    await job.updateProgress(80);
    await supabase
      .from('transcripts')
      .insert({
        project_id: projectId,
        text: transcript.text,
        segments: transcript.segments,
        language: transcript.language,
        duration: transcript.duration,
      });

    // プロジェクト取得（設定値を取得するため）
    const { data: project } = await supabase
      .from('projects')
      .select('target_count, target_duration')
      .eq('id', projectId)
      .single();

    // ステータス更新
    await supabase
      .from('projects')
      .update({ status: 'analyzing' })
      .eq('id', projectId);

    // 次のジョブをエンキュー
    await job.updateProgress(90);
    const analyzeJobData: AnalyzeJob = {
      projectId,
      transcript: transcript.text,
      targetCount: project?.target_count ?? 5,
      targetDuration: project?.target_duration ?? 60,
    };
    await analyzeQueue.add('analyze', analyzeJobData, defaultJobOptions);

    await job.updateProgress(100);

    return { success: true, projectId, language: transcript.language };

  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}
