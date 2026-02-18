import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { getDownloadUrl } from '@/lib/r2/client';
import { exportSchema } from '@/lib/validations/clip';
import { v4 as uuid } from 'uuid';
import { ZodError } from 'zod';

// POST /api/export - クリップエクスポート（一括ダウンロードURL生成）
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
    const validated = exportSchema.parse(body);

    // クリップ取得（所有権はプロジェクト経由で確認）
    const { data: clips, error: clipsError } = await supabase
      .from('clips')
      .select('id, project_id, title, output_url, status')
      .in('id', validated.clip_ids)
      .eq('user_id', user.id);

    if (clipsError) throw clipsError;

    if (!clips || clips.length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'No clips found' } },
        { status: 404 }
      );
    }

    // 未完了クリップチェック
    const incompleteClips = clips.filter((c) => c.status !== 'completed');
    if (incompleteClips.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_STATE',
            message: `${incompleteClips.length} clip(s) are not yet completed`,
            details: { incomplete_clip_ids: incompleteClips.map((c) => c.id) },
          },
        },
        { status: 400 }
      );
    }

    // 単一クリップの場合はすぐにURLを返す
    if (validated.clip_ids.length === 1 && validated.format === 'individual') {
      const clip = clips[0];

      if (!clip.output_url) {
        return NextResponse.json(
          {
            success: false,
            error: { code: 'NOT_FOUND', message: 'Clip output file not available' },
          },
          { status: 404 }
        );
      }

      // R2キーをURLから抽出してsigned URLを生成
      const r2Key = extractR2Key(clip.output_url);
      const downloadUrl = r2Key
        ? await getDownloadUrl(r2Key, 3600)
        : clip.output_url;

      const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();

      return NextResponse.json({
        success: true,
        data: {
          export_id: uuid(),
          status: 'completed',
          clips: [
            {
              id: clip.id,
              download_url: downloadUrl,
              filename: `clip_${clip.id}.mp4`,
              expires_at: expiresAt,
            },
          ],
        },
      });
    }

    // 複数クリップの場合は各クリップのダウンロードURLを生成
    const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
    const clipDownloads = await Promise.all(
      clips.map(async (clip) => {
        if (!clip.output_url) return null;
        const r2Key = extractR2Key(clip.output_url);
        const downloadUrl = r2Key
          ? await getDownloadUrl(r2Key, 3600)
          : clip.output_url;
        return {
          id: clip.id,
          download_url: downloadUrl,
          filename: `clip_${clip.id}.mp4`,
          expires_at: expiresAt,
        };
      })
    );

    const validDownloads = clipDownloads.filter(Boolean);
    const exportId = uuid();

    return NextResponse.json(
      {
        success: true,
        data: {
          export_id: exportId,
          status: 'completed',
          clips: validDownloads,
          include_metadata: validated.include_metadata,
          expires_at: expiresAt,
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
    console.error('POST /api/export error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to process export' } },
      { status: 500 }
    );
  }
}

/**
 * R2パブリックURLからストレージキーを抽出する
 * 例: https://cdn.clipremix.com/clips/proj-1/clip-1/output.mp4 -> clips/proj-1/clip-1/output.mp4
 */
function extractR2Key(url: string): string | null {
  try {
    const publicUrlBase = process.env.R2_PUBLIC_URL;
    if (!publicUrlBase) return null;
    const urlObj = new URL(url);
    const baseObj = new URL(publicUrlBase);
    if (urlObj.hostname !== baseObj.hostname) return null;
    return urlObj.pathname.replace(/^\//, '');
  } catch {
    return null;
  }
}
