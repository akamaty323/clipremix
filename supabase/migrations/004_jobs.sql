-- ============================================================
-- 004_jobs.sql
-- jobs テーブル
-- ============================================================

CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  clip_id UUID REFERENCES clips(id) ON DELETE CASCADE,

  -- ジョブ情報
  type TEXT NOT NULL CHECK (type IN (
    'upload',            -- アップロード処理
    'extract_audio',     -- 音声抽出
    'transcribe',        -- 文字起こし
    'analyze',           -- 見どころ分析
    'generate_clip',     -- クリップ生成
    'render',            -- レンダリング
    'cleanup'            -- クリーンアップ
  )),
  priority INT NOT NULL DEFAULT 0,              -- 優先度（高い=先に処理）

  -- ステータス
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending',           -- 待機中
    'queued',            -- キュー投入済み
    'active',            -- 処理中
    'completed',         -- 完了
    'failed',            -- 失敗
    'retrying'           -- リトライ中
  )),
  progress INT NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),

  -- ワーカー情報
  worker_id TEXT,                               -- 処理中のワーカーID
  queue_job_id TEXT,                            -- BullMQ Job ID

  -- 結果
  result JSONB,
  error_message TEXT,
  error_stack TEXT,

  -- リトライ
  retries INT NOT NULL DEFAULT 0,
  max_retries INT NOT NULL DEFAULT 3,
  retry_delay INT DEFAULT 60000,                -- ミリ秒

  -- タイムスタンプ
  queued_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX idx_jobs_project ON jobs(project_id);
CREATE INDEX idx_jobs_clip ON jobs(clip_id);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_type_status ON jobs(type, status);
CREATE INDEX idx_jobs_pending ON jobs(type, priority DESC, created_at) WHERE status = 'pending';
