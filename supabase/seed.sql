-- ============================================================
-- ClipRemix シードデータ
-- supabase/seed.sql
--
-- 使用方法:
--   supabase db seed
--   または
--   psql "$DATABASE_URL" -f supabase/seed.sql
-- ============================================================

-- ============================================================
-- style_presets シードデータ
-- ============================================================

-- 既存データをクリア（冪等性のため）
TRUNCATE style_presets RESTART IDENTITY CASCADE;

INSERT INTO style_presets (
  name,
  description,
  config,
  is_premium,
  is_active,
  sort_order
) VALUES

-- 1. Default: シンプル・万能
(
  'Default',
  'シンプルでクリーンなスタイル。どんなコンテンツにも使えるベーシックな設定です。',
  '{
    "zoom_effect": false,
    "zoom_intensity": 1.0,
    "transition": "cut",
    "transition_duration": 0.0,
    "background_blur": false,
    "add_progress_bar": false,
    "add_watermark": false,
    "subtitle_style": {
      "font_size": 48,
      "font_color": "#FFFFFF",
      "background_color": "#000000",
      "background_opacity": 0.7,
      "position": "bottom",
      "animation": "none"
    }
  }'::jsonb,
  false,
  true,
  0
),

-- 2. Zoom: ダイナミックズーム
(
  'Zoom',
  'ズームイン効果でインパクトを強調。TikTok・Reels向けのダイナミックなスタイル。',
  '{
    "zoom_effect": true,
    "zoom_intensity": 1.3,
    "transition": "fade",
    "transition_duration": 0.3,
    "background_blur": false,
    "add_progress_bar": false,
    "add_watermark": false,
    "subtitle_style": {
      "font_size": 52,
      "font_color": "#FFFFFF",
      "background_color": "#000000",
      "background_opacity": 0.6,
      "position": "bottom",
      "animation": "word_highlight"
    }
  }'::jsonb,
  false,
  true,
  1
),

-- 3. Dynamic: プレミアムダイナミック
(
  'Dynamic',
  'スライドトランジション＋プログレスバーで視聴者を引き込む。プレミアムスタイル。',
  '{
    "zoom_effect": true,
    "zoom_intensity": 1.2,
    "transition": "slide",
    "transition_duration": 0.5,
    "background_blur": false,
    "add_progress_bar": true,
    "add_watermark": false,
    "subtitle_style": {
      "font_size": 50,
      "font_color": "#FFDD00",
      "background_color": "#000000",
      "background_opacity": 0.75,
      "position": "bottom",
      "animation": "typewriter"
    }
  }'::jsonb,
  true,
  true,
  2
),

-- 4. Podcast: ポッドキャスト・トーク向け
(
  'Podcast',
  '背景ぼかし＋プログレスバーでポッドキャストやトーク動画に最適。プレミアムスタイル。',
  '{
    "zoom_effect": false,
    "zoom_intensity": 1.0,
    "transition": "fade",
    "transition_duration": 0.4,
    "background_blur": true,
    "add_progress_bar": true,
    "add_watermark": false,
    "subtitle_style": {
      "font_size": 46,
      "font_color": "#FFFFFF",
      "background_color": "#1A1A2E",
      "background_opacity": 0.85,
      "position": "bottom",
      "animation": "fade_in"
    }
  }'::jsonb,
  true,
  true,
  3
),

-- 5. Minimal: ミニマル字幕なし
(
  'Minimal',
  '字幕なし・エフェクトなしの超シンプルスタイル。素材をそのまま活かしたい場合に。',
  '{
    "zoom_effect": false,
    "zoom_intensity": 1.0,
    "transition": "cut",
    "transition_duration": 0.0,
    "background_blur": false,
    "add_progress_bar": false,
    "add_watermark": false,
    "subtitle_style": null
  }'::jsonb,
  false,
  true,
  4
),

-- 6. Bold: 強調テロップ
(
  'Bold',
  '大きな太字テロップでメッセージを強調。教育コンテンツ・解説動画向け。',
  '{
    "zoom_effect": false,
    "zoom_intensity": 1.1,
    "transition": "fade",
    "transition_duration": 0.2,
    "background_blur": false,
    "add_progress_bar": false,
    "add_watermark": false,
    "subtitle_style": {
      "font_size": 64,
      "font_color": "#FFFFFF",
      "background_color": "#E74C3C",
      "background_opacity": 0.9,
      "position": "center",
      "animation": "pop_in"
    }
  }'::jsonb,
  true,
  true,
  5
),

-- 7. Cinematic: シネマティック
(
  'Cinematic',
  'レターボックス＋フェードで映画のような雰囲気を演出。プレミアムスタイル。',
  '{
    "zoom_effect": false,
    "zoom_intensity": 1.0,
    "transition": "fade",
    "transition_duration": 0.8,
    "background_blur": false,
    "add_progress_bar": false,
    "add_watermark": false,
    "letterbox": true,
    "subtitle_style": {
      "font_size": 44,
      "font_color": "#F5E6C8",
      "background_color": "#000000",
      "background_opacity": 0.5,
      "position": "bottom",
      "animation": "fade_in"
    }
  }'::jsonb,
  true,
  true,
  6
),

-- 8. News: ニュース風
(
  'News',
  'ニュースキャスター風の字幕スタイル。ビジネス・情報系コンテンツに。',
  '{
    "zoom_effect": false,
    "zoom_intensity": 1.0,
    "transition": "cut",
    "transition_duration": 0.0,
    "background_blur": false,
    "add_progress_bar": false,
    "add_watermark": false,
    "lower_third": true,
    "subtitle_style": {
      "font_size": 42,
      "font_color": "#FFFFFF",
      "background_color": "#003087",
      "background_opacity": 0.95,
      "position": "bottom_bar",
      "animation": "slide_in"
    }
  }'::jsonb,
  true,
  true,
  7
);

-- ============================================================
-- 確認クエリ
-- ============================================================

DO $$
DECLARE
  preset_count INT;
  free_count INT;
  premium_count INT;
BEGIN
  SELECT COUNT(*) INTO preset_count FROM style_presets;
  SELECT COUNT(*) INTO free_count FROM style_presets WHERE is_premium = false;
  SELECT COUNT(*) INTO premium_count FROM style_presets WHERE is_premium = true;

  RAISE NOTICE '=== style_presets シード完了 ===';
  RAISE NOTICE '総数: % 件', preset_count;
  RAISE NOTICE '無料: % 件', free_count;
  RAISE NOTICE 'プレミアム: % 件', premium_count;
END $$;
