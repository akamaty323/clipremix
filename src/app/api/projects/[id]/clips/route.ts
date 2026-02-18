import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { clipCreateSchema } from '@/lib/validations/clip';
import { getGenerateClipQueue, defaultJobOptions } from '@/lib/queue/client';
import { v4 as uuid } from 'uuid';
import { ZodError } from 'zod';

type RouteParams = { params: Promise<{ id: string }> };

// GET /api/projects/[id]/clips - クリップ一覧取得
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: projectId } = await params;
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

    // プロジェクト所有権確認
    const { data: project } = await supabase
      .from('projects')
      .select('id, target_ratio, add_subtitles, subtitle_style, source_url, source_file_key')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single();

    if (!project) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } },
        { status: 404 }
      );
    }

    const { data: clips, error: queryError } = await supabase
      .from('clips')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true });

    if (queryError) throw queryError;

    return NextResponse.json({
      success: true,
      data: clips ?? [],
    });
  } catch (error) {
    console.error('GET /api/projects/[id]/clips error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch clips' } },
      { status: 500 }
    );
  }
}

// POST /api/projects/[id]/clips - カスタムクリップ追加
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: projectId } = await params;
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

    if (project.status !== 'completed') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_STATE',
            message: 'Project must be completed before adding custom clips',
          },
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validated = clipCreateSchema.parse(body);

    const clipId = uuid();
    const duration = validated.end_time - validated.start_time;

    const { data: clip, error: insertError } = await supabase
      .from('clips')
      .insert({
        id: clipId,
        project_id: projectId,
        user_id: user.id,
        title: validated.user_title ?? `Custom clip ${new Date().toISOString()}`,
        start_time: validated.start_time,
        end_time: validated.end_time,
        duration,
        status: 'pending',
      })
      .select()
      .single();

    if (insertError) throw insertError;

    // ジョブキューに投入
    const sourceUrl = project.source_url ?? '';
    const generateClipQueue = getGenerateClipQueue();
    const jobId = await generateClipQueue.add(
      `generate-clip-${clipId}`,
      {
        projectId,
        clipId,
        sourceUrl,
        startTime: validated.start_time,
        endTime: validated.end_time,
        targetRatio: project.target_ratio,
        addSubtitles: project.add_subtitles,
        subtitleConfig: project.subtitle_style ?? {},
        transcriptSegments: [],
      },
      defaultJobOptions
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          id: clip.id,
          status: clip.status,
          job_id: jobId.id,
        },
      },
      { status: 202 }
    );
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
    console.error('POST /api/projects/[id]/clips error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create clip' } },
      { status: 500 }
    );
  }
}
