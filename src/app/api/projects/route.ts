import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { getUploadUrl } from '@/lib/r2/client';
import {
  projectCreateSchema,
  projectListQuerySchema,
} from '@/lib/validations/project';
import { v4 as uuid } from 'uuid';
import { ZodError } from 'zod';

// GET /api/projects - プロジェクト一覧取得
export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const query = projectListQuerySchema.parse({
      page: searchParams.get('page') ?? 1,
      per_page: searchParams.get('per_page') ?? 20,
      status: searchParams.get('status') ?? undefined,
    });

    const from = (query.page - 1) * query.per_page;
    const to = from + query.per_page - 1;

    let dbQuery = supabase
      .from('projects')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (query.status) {
      dbQuery = dbQuery.eq('status', query.status);
    }

    const { data: projects, error: queryError, count } = await dbQuery;

    if (queryError) throw queryError;

    const total = count ?? 0;
    const total_pages = Math.ceil(total / query.per_page);

    return NextResponse.json({
      success: true,
      data: projects ?? [],
      pagination: {
        page: query.page,
        per_page: query.per_page,
        total,
        total_pages,
        has_next: query.page < total_pages,
        has_prev: query.page > 1,
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid query parameters',
            details: error.flatten(),
          },
        },
        { status: 400 }
      );
    }
    console.error('GET /api/projects error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch projects' } },
      { status: 500 }
    );
  }
}

// POST /api/projects - プロジェクト作成（アップロード開始）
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

    // クォータチェック
    const { data: quotaCheck } = await supabase.rpc('check_user_quota', {
      p_user_id: user.id,
    });

    if (!quotaCheck?.[0]?.can_create) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'QUOTA_EXCEEDED',
            message: 'Monthly quota exceeded. Please upgrade your plan.',
          },
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validated = projectCreateSchema.parse(body);

    const projectId = uuid();

    const { data: project, error: insertError } = await supabase
      .from('projects')
      .insert({
        id: projectId,
        user_id: user.id,
        title: validated.title,
        source_type: validated.source_type,
        target_duration: validated.target_duration,
        target_count: validated.target_count,
        target_ratio: validated.target_ratio as '16:9' | '9:16' | '1:1',
        add_subtitles: validated.add_subtitles,
        subtitle_style: validated.subtitle_style,
        style_preset_id: validated.style_preset_id ?? null,
        status: 'pending',
      })
      .select()
      .single();

    if (insertError) throw insertError;

    // アップロードURL生成（uploadタイプのみ）
    let uploadUrl: string | undefined;
    let uploadExpiresAt: string | undefined;

    if (validated.source_type === 'upload') {
      const uploadKey = `sources/${user.id}/${projectId}/source.mp4`;
      uploadUrl = await getUploadUrl(uploadKey, 'video/mp4', 900);
      uploadExpiresAt = new Date(Date.now() + 900 * 1000).toISOString();
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          id: project.id,
          status: project.status,
          ...(uploadUrl && { upload_url: uploadUrl }),
          ...(uploadExpiresAt && { upload_expires_at: uploadExpiresAt }),
        },
      },
      { status: 201 }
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
    console.error('POST /api/projects error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create project' } },
      { status: 500 }
    );
  }
}
