import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { uploadCompleteSchema } from '@/lib/validations/project';
import { getExtractAudioQueue, defaultJobOptions } from '@/lib/queue/client';
import { getPublicUrl } from '@/lib/r2/client';
import { ZodError } from 'zod';

// POST /api/upload/complete - アップロード完了通知 -> ジョブキュー投入
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabase();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: { code: 'AUTH_REQUIRED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    // project_id をクエリパラメータから取得
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('project_id');

    if (!projectId) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'project_id query parameter is required' },
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validated = uploadCompleteSchema.parse(body);

    // プロジェクト取得・所有権確認
    const { data: project } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single();

    if (!project) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } },
        { status: 404 }
      );
    }

    if (project.status !== 'uploading') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_STATE',
            message: 'Project is not in uploading status',
          },
        },
        { status: 400 }
      );
    }

    // プロジェクト情報を更新
    const sourceUrl = project.source_file_key
      ? getPublicUrl(project.source_file_key)
      : null;

    const { error: updateError } = await supabase
      .from('projects')
      .update({
        status: 'processing',
        source_url: sourceUrl,
        duration: validated.duration ?? null,
      })
      .eq('id', projectId);

    if (updateError) throw updateError;

    // ジョブをキューに投入（音声抽出から開始）
    const extractAudioQueue = getExtractAudioQueue();
    const job = await extractAudioQueue.add(
      `extract-audio-${projectId}`,
      {
        projectId,
        sourceUrl: sourceUrl ?? '',
      },
      defaultJobOptions
    );

    return NextResponse.json({
      success: true,
      data: {
        id: projectId,
        status: 'processing',
        jobs: [
          {
            id: job.id,
            type: 'extract_audio',
            status: 'queued',
          },
        ],
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request body',
            details: error.flatten(),
          },
        },
        { status: 400 }
      );
    }
    console.error('POST /api/upload/complete error:', error);
    return NextResponse.json(
      {
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Failed to process upload completion' },
      },
      { status: 500 }
    );
  }
}
