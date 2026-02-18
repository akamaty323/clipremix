-- ============================================================
-- 003_clips.sql
-- clips テーブル
-- ============================================================

CREATE TABLE clips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,

  -- タイムライン
  start_time DECIMAL(10,3) NOT NULL,            -- 開始時間（秒、ミリ秒精度）
  end_time DECIMAL(10,3) NOT NULL,              -- 終了時間
  duration DECIMAL(10,3) GENERATED ALWAYS AS (end_time - start_time) STORED,

  -- AI生成コンテンツ
  title TEXT,                                   -- AIが生成したタイトル
  hook TEXT,                                    -- 冒頭フック文
  reason TEXT,                                  -- この区間を選んだ理由
  score INT CHECK (score BETWEEN 1 AND 10),     -- スコア（1-10）
  hashtags TEXT[] DEFAULT '{}',                 -- 推奨ハッシュタグ
  keywords TEXT[] DEFAULT '{}',                 -- 検出キーワード

  -- 文字起こし（この区間のみ）
  transcript_text TEXT,
  transcript_segments JSONB,                    -- タイムスタンプ付きセグメント

  -- 出力ファイル
  output_url TEXT,                              -- 最終出力動画URL
  thumbnail_url TEXT,                           -- サムネイルURL
  preview_url TEXT,                             -- プレビュー動画URL（低解像度）

  -- ステータス
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending',           -- 待機中
    'processing',        -- 処理中
    'completed',         -- 完了
    'failed'             -- 失敗
  )),
  error_message TEXT,

  -- ユーザー操作
  is_selected BOOLEAN NOT NULL DEFAULT true,    -- エクスポート対象
  is_edited BOOLEAN NOT NULL DEFAULT false,     -- ユーザーが編集した
  user_title TEXT,                              -- ユーザーが設定したタイトル
  sort_order INT NOT NULL DEFAULT 0,            -- 表示順

  -- メタデータ
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX idx_clips_project ON clips(project_id);
CREATE INDEX idx_clips_project_order ON clips(project_id, sort_order);
CREATE INDEX idx_clips_status ON clips(status);

-- 制約: start_time < end_time
ALTER TABLE clips ADD CONSTRAINT check_time_range CHECK (start_time < end_time);
