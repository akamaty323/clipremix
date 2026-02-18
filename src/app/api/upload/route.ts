import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { getUploadUrl } from '@/lib/r2/client';
import { uploadRequestSchema } from '@/lib/validations/clip';
import { ZodError } from 'zod';

// POST /api/upload - presigned URL取得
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

    const body = await request.json();
    const validated = uploadRequestSchema.parse(body);

    // プロジェクト所有権確認
    const { data: project } = await supabase
      .from('projects')
      .select('id, status')
      .eq('id', validated.project_id)
      .eq('user_id', user.id)
      .single();

    if (!project) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } },
        { status: 404 }
      );
    }

    if (project.status !== 'pending') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_STATE',
            message: 'Upload is only allowed for projects in pending status',
          },
        },
        { status: 400 }
      );
    }

    // ファイルサイズチェック（2GB上限）
    const MAX_SIZE = 2 * 1024 * 1024 * 1024;
    if (validated.size > MAX_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: 'File size exceeds the 2GB limit',
          },
        },
        { status: 413 }
      );
    }

    const ext = validated.filename.split('.').pop()?.toLowerCase() ?? 'mp4';
    const uploadKey = `sources/${user.id}/${validated.project_id}/source.${ext}`;

    // presigned URL生成（有効期限15分）
    const uploadUrl = await getUploadUrl(uploadKey, validated.content_type, 900);
    const expiresAt = new Date(Date.now() + 900 * 1000).toISOString();

    // プロジェクトにファイルキーを保存
    await supabase
      .from('projects')
      .update({ source_file_key: uploadKey, status: 'uploading' })
      .eq('id', validated.project_id);

    return NextResponse.json({
      success: true,
      data: {
        upload_url: uploadUrl,
        upload_key: uploadKey,
        expires_at: expiresAt,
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
    console.error('POST /api/upload error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to generate upload URL' } },
      { status: 500 }
    );
  }
}
