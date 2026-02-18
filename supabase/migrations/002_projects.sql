-- ============================================================
-- 002_projects.sql
-- projects テーブル
-- ============================================================

-- style_presets への前方参照を許可するため、先にテーブルを作成する
-- (style_presets は 005 で作成するが、FK は後から追加)

CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- 基本情報
  title TEXT NOT NULL,
  description TEXT,

  -- ステータス
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending',           -- 待機中
    'uploading',         -- アップロード中
    'uploaded',          -- アップロード完了
    'extracting_audio',  -- 音声抽出中
    'transcribing',      -- 文字起こし中
    'analyzing',         -- 見どころ分析中
    'generating',        -- クリップ生成中
    'rendering',         -- レンダリング中
    'completed',         -- 完了
    'failed'             -- 失敗
  )),

  -- ソース動画
  source_type TEXT NOT NULL DEFAULT 'upload' CHECK (source_type IN ('upload', 'youtube', 'url')),
  source_url TEXT,                              -- R2 URL or YouTube URL
  source_filename TEXT,
  source_duration INT,                          -- 秒
  source_size BIGINT,                           -- バイト
  source_resolution TEXT,                       -- "1920x1080"
  source_fps DECIMAL(5,2),

  -- 生成設定
  target_duration INT NOT NULL DEFAULT 60,      -- 目標クリップ長（秒）
  target_count INT NOT NULL DEFAULT 5,          -- 生成クリップ数
  target_ratio TEXT NOT NULL DEFAULT '9:16' CHECK (target_ratio IN ('9:16', '16:9', '1:1', '4:5')),
  style_preset_id UUID,                         -- FK は 005 で追加

  -- 字幕設定
  add_subtitles BOOLEAN NOT NULL DEFAULT true,
  subtitle_style TEXT DEFAULT 'default',
  subtitle_config JSONB DEFAULT '{
    "font_size": 48,
    "font_color": "#FFFFFF",
    "background_color": "#000000",
    "background_opacity": 0.7,
    "position": "bottom",
    "animation": "word_highlight"
  }'::jsonb,

  -- 文字起こし結果
  transcript_json JSONB,                        -- Whisperの結果（タイムスタンプ付き）
  transcript_text TEXT,                         -- プレーンテキスト

  -- 処理メタデータ
  processing_meta JSONB DEFAULT '{}'::jsonb,    -- 処理情報（使用モデル、コスト等）
  error_message TEXT,
  error_details JSONB,

  -- メタデータ
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- インデックス
CREATE INDEX idx_projects_user ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_user_status ON projects(user_id, status);
CREATE INDEX idx_projects_created ON projects(created_at DESC);
