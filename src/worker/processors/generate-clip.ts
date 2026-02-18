import { Job } from 'bullmq';
import { createClient } from '@supabase/supabase-js';
import { cutVideo, generateThumbnail } from '../services/ffmpeg';
import { uploadFile, getPublicUrl } from '../../lib/r2/client';
import { generateSubtitleFile } from '../services/subtitle';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import type { GenerateClipJob } from '../queues';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function processGenerateClip(job: Job<GenerateClipJob>) {
  const {
    projectId,
    clipId,
    sourceUrl,
    startTime,
    endTime,
    targetRatio,
    addSubtitles,
    subtitleConfig,
    transcriptSegments,
  } = job.data;

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'clip-'));
  const inputPath = path.join(tempDir, 'source.mp4');
  const outputPath = path.join(tempDir, 'output.mp4');
  const thumbPath = path.join(tempDir, 'thumb.jpg');
  const subtitlePath = path.join(tempDir, 'subtitles.srt');

  try {
    // ステータス更新
    await updateClipStatus(clipId, 'processing');

    // ソースダウンロード
    await job.updateProgress(10);
    const response = await fetch(sourceUrl);
    if (!response.ok) {
      throw new Error(`Failed to download source: ${response.statusText}`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(inputPath, buffer);

    // 字幕ファイル生成
    if (addSubtitles && transcriptSegments.length > 0) {
      await job.updateProgress(20);
      await generateSubtitleFile(
        transcriptSegments,
        subtitlePath,
        startTime,
        subtitleConfig
      );
    }

    // 動画カット
    await job.updateProgress(30);
    await cutVideo(inputPath, outputPath, startTime, endTime, {
      targetRatio,
      addSubtitles,
      subtitlePath: addSubtitles ? subtitlePath : undefined,
    });

    // サムネイル生成
    await job.updateProgress(70);
    await generateThumbnail(inputPath, thumbPath, startTime + (endTime - startTime) / 2);

    // アップロード
    await job.updateProgress(80);
    const outputKey = `clips/${projectId}/${clipId}/output.mp4`;
    const thumbKey = `clips/${projectId}/${clipId}/thumbnail.jpg`;

    const outputBuffer = await fs.readFile(outputPath);
    const thumbBuffer = await fs.readFile(thumbPath);

    await Promise.all([
      uploadFile(outputKey, outputBuffer, 'video/mp4'),
      uploadFile(thumbKey, thumbBuffer, 'image/jpeg'),
    ]);

    // DB更新
    await job.updateProgress(90);
    await supabase
      .from('clips')
      .update({
        status: 'completed',
        output_url: getPublicUrl(outputKey),
        thumbnail_url: getPublicUrl(thumbKey),
      })
      .eq('id', clipId);

    // プロジェクト完了チェック
    await checkProjectCompletion(projectId);

    await job.updateProgress(100);

    return { success: true, clipId };

  } finally {
    // クリーンアップ
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

async function updateClipStatus(clipId: string, status: string) {
  await supabase
    .from('clips')
    .update({ status })
    .eq('id', clipId);
}

async function checkProjectCompletion(projectId: string) {
  const { data: clips } = await supabase
    .from('clips')
    .select('status')
    .eq('project_id', projectId);

  const allCompleted = clips?.every(c => c.status === 'completed');

  if (allCompleted) {
    await supabase
      .from('projects')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', projectId);
  }
}
