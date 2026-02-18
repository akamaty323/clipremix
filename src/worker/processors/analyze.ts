import { Job } from 'bullmq';
import { createClient } from '@supabase/supabase-js';
import { analyzeHighlights } from '../services/claude';
import { generateClipQueue, defaultJobOptions } from '../queues';
import type { AnalyzeJob, GenerateClipJob } from '../queues';
import { v4 as uuid } from 'uuid';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function processAnalyze(job: Job<AnalyzeJob>) {
  const { projectId, transcript, targetCount, targetDuration } = job.data;

  // Claude で見どころ検出
  await job.updateProgress(10);
  const suggestions = await analyzeHighlights(transcript, {
    targetCount,
    targetDuration,
  });

  // プロジェクト設定を取得
  await job.updateProgress(40);
  const { data: project } = await supabase
    .from('projects')
    .select('source_url, target_ratio, add_subtitles, subtitle_style')
    .eq('id', projectId)
    .single();

  if (!project) {
    throw new Error(`Project not found: ${projectId}`);
  }

  // トランスクリプトのセグメントを取得
  const { data: transcriptData } = await supabase
    .from('transcripts')
    .select('segments')
    .eq('project_id', projectId)
    .single();

  // クリップレコードを作成 & generate-clip ジョブをエンキュー
  await job.updateProgress(50);
  const clipJobs = suggestions.map(async (suggestion) => {
    const clipId = uuid();

    // DB にクリップレコード挿入
    await supabase.from('clips').insert({
      id: clipId,
      project_id: projectId,
      start_time: suggestion.startTime,
      end_time: suggestion.endTime,
      title: suggestion.title,
      hook: suggestion.hook,
      reason: suggestion.reason,
      score: suggestion.score,
      hashtags: suggestion.hashtags,
      keywords: suggestion.keywords,
      status: 'pending',
    });

    // generate-clip ジョブをエンキュー
    const generateClipJobData: GenerateClipJob = {
      projectId,
      clipId,
      sourceUrl: project.source_url,
      startTime: suggestion.startTime,
      endTime: suggestion.endTime,
      targetRatio: project.target_ratio ?? '16:9',
      addSubtitles: project.add_subtitles ?? false,
      subtitleConfig: project.subtitle_style ?? {},
      transcriptSegments: transcriptData?.segments ?? [],
    };

    await generateClipQueue.add(
      'generate-clip',
      generateClipJobData,
      defaultJobOptions
    );
  });

  await Promise.all(clipJobs);

  // ステータス更新
  await job.updateProgress(90);
  await supabase
    .from('projects')
    .update({ status: 'generating' })
    .eq('id', projectId);

  await job.updateProgress(100);

  return { success: true, projectId, clipCount: suggestions.length };
}
