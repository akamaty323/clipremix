import { Job } from 'bullmq';
import { createClient } from '@supabase/supabase-js';
import { extractAudio } from '../services/ffmpeg';
import { transcribeQueue, defaultJobOptions } from '../queues';
import type { ExtractAudioJob, TranscribeJob } from '../queues';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function processExtractAudio(job: Job<ExtractAudioJob>) {
  const { projectId, sourceUrl } = job.data;

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'extract-'));
  const inputPath = path.join(tempDir, 'source.mp4');
  const outputPath = path.join(tempDir, 'audio.mp3');

  try {
    // ステータス更新
    await supabase
      .from('projects')
      .update({ status: 'extracting' })
      .eq('id', projectId);

    // ソースダウンロード
    await job.updateProgress(10);
    const response = await fetch(sourceUrl);
    if (!response.ok) {
      throw new Error(`Failed to download source: ${response.statusText}`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(inputPath, buffer);

    // 音声抽出
    await job.updateProgress(30);
    await extractAudio(inputPath, outputPath);

    // R2へアップロード
    await job.updateProgress(70);
    const audioKey = `audio/${projectId}/audio.mp3`;
    const audioBuffer = await fs.readFile(outputPath);

    const { uploadFile, getPublicUrl } = await import('../../lib/r2/client');
    await uploadFile(audioKey, audioBuffer, 'audio/mpeg');
    const audioUrl = getPublicUrl(audioKey);

    // DBにaudio_url保存 & ステータス更新
    await job.updateProgress(90);
    await supabase
      .from('projects')
      .update({
        status: 'transcribing',
        audio_url: audioUrl,
      })
      .eq('id', projectId);

    // 次のジョブをエンキュー
    const transcribeJobData: TranscribeJob = { projectId, audioUrl };
    await transcribeQueue.add('transcribe', transcribeJobData, defaultJobOptions);

    await job.updateProgress(100);

    return { success: true, projectId, audioUrl };

  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}
