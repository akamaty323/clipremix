-- ============================================================
-- 005_style_presets.sql
-- style_presets テーブル + 初期データ
-- ============================================================

CREATE TABLE style_presets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- 基本情報
  name TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,

  -- 設定
  config JSONB NOT NULL DEFAULT '{
    "zoom_effect": false,
    "zoom_intensity": 1.2,
    "transition": "fade",
    "transition_duration": 0.5,
    "background_blur": false,
    "add_progress_bar": false,
    "add_watermark": false
  }'::jsonb,

  -- プレミアム
  is_premium BOOLEAN NOT NULL DEFAULT false,

  -- 公開設定
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,

  -- メタデータ
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 初期データ
INSERT INTO style_presets (name, description, config, is_premium, sort_order) VALUES
('Default', 'シンプルなスタイル', '{"zoom_effect": false, "transition": "cut"}', false, 0),
('Zoom', 'ズームイン効果付き', '{"zoom_effect": true, "zoom_intensity": 1.3, "transition": "fade"}', false, 1),
('Dynamic', '動的なトランジション', '{"zoom_effect": true, "transition": "slide", "add_progress_bar": true}', true, 2),
('Podcast', 'ポッドキャスト向け', '{"background_blur": true, "add_progress_bar": true}', true, 3);

-- projects.style_preset_id への外部キー制約を追加
-- (projects は 002 で作成済み、style_presets はこのマイグレーションで作成)
ALTER TABLE projects
  ADD CONSTRAINT fk_projects_style_preset
  FOREIGN KEY (style_preset_id)
  REFERENCES style_presets(id);
