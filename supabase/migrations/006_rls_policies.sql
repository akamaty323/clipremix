-- ============================================================
-- 006_rls_policies.sql
-- 全RLSポリシー
-- ============================================================

-- ===================================
-- RLS有効化
-- ===================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE clips ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
-- api_keys と usage_logs は Phase 2 で追加

-- ===================================
-- profiles ポリシー
-- ===================================

CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- ===================================
-- subscriptions ポリシー
-- ===================================

CREATE POLICY "subscriptions_select_own" ON subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- INSERT/UPDATE は Webhook 経由のみ（Service Role）

-- ===================================
-- projects ポリシー
-- ===================================

CREATE POLICY "projects_select_own" ON projects
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "projects_insert_own" ON projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "projects_update_own" ON projects
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "projects_delete_own" ON projects
  FOR DELETE USING (auth.uid() = user_id);

-- ===================================
-- clips ポリシー
-- ===================================

CREATE POLICY "clips_select_own" ON clips
  FOR SELECT USING (
    project_id IN (SELECT id FROM projects WHERE user_id = auth.uid())
  );

CREATE POLICY "clips_update_own" ON clips
  FOR UPDATE USING (
    project_id IN (SELECT id FROM projects WHERE user_id = auth.uid())
  );

-- INSERT/DELETE は Backend のみ

-- ===================================
-- jobs ポリシー
-- ===================================

CREATE POLICY "jobs_select_own" ON jobs
  FOR SELECT USING (
    project_id IN (SELECT id FROM projects WHERE user_id = auth.uid())
  );

-- 操作は Backend のみ

-- api_keys と usage_logs は Phase 2 で追加

-- ===================================
-- style_presets (公開読み取り)
-- ===================================

ALTER TABLE style_presets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "style_presets_select_all" ON style_presets
  FOR SELECT USING (is_active = true);

-- ===================================
-- Storage RLS ポリシー
-- （Cloudflare R2 を使用するため、Supabase Storage は未使用）
-- ===================================
