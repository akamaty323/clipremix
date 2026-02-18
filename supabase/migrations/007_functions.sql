-- ============================================================
-- 007_functions.sql
-- 関数・トリガー
-- ============================================================

-- ===================================
-- 4.1 ユーザー作成時の自動プロフィール作成
-- ===================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, display_name, avatar_url, quota_reset_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url',
    DATE_TRUNC('month', NOW()) + INTERVAL '1 month'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ===================================
-- 4.2 updated_at 自動更新
-- ===================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 各テーブルに適用
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER set_updated_at_projects
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER set_updated_at_clips
  BEFORE UPDATE ON clips
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER set_updated_at_subscriptions
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ===================================
-- 4.3 プロジェクト完了時の処理
-- ===================================

CREATE OR REPLACE FUNCTION on_project_completed()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    NEW.completed_at = NOW();

    -- 使用量カウント
    UPDATE profiles
    SET monthly_used = monthly_used + 1
    WHERE id = NEW.user_id;

    -- ログ記録
    INSERT INTO usage_logs (user_id, project_id, action, credits_used)
    VALUES (NEW.user_id, NEW.id, 'clips_generated', 1);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_project_completed
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION on_project_completed();

-- ===================================
-- 4.4 月次クォータリセット
-- ===================================

CREATE OR REPLACE FUNCTION reset_monthly_quotas()
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET
    monthly_used = 0,
    quota_reset_at = DATE_TRUNC('month', NOW()) + INTERVAL '1 month'
  WHERE quota_reset_at <= NOW();
END;
$$ LANGUAGE plpgsql;

-- Cron Job で毎日実行
-- SELECT cron.schedule('reset-quotas', '0 0 * * *', 'SELECT reset_monthly_quotas()');

-- ===================================
-- 4.5 クォータチェック関数
-- ===================================

CREATE OR REPLACE FUNCTION check_user_quota(p_user_id UUID)
RETURNS TABLE (
  can_create BOOLEAN,
  remaining INT,
  quota INT,
  used INT,
  plan TEXT
) AS $$
DECLARE
  v_profile profiles%ROWTYPE;
  v_subscription subscriptions%ROWTYPE;
BEGIN
  SELECT * INTO v_profile FROM profiles WHERE id = p_user_id;
  SELECT * INTO v_subscription FROM subscriptions
    WHERE user_id = p_user_id AND status = 'active'
    ORDER BY created_at DESC LIMIT 1;

  RETURN QUERY SELECT
    v_profile.monthly_used < v_profile.monthly_quota AS can_create,
    v_profile.monthly_quota - v_profile.monthly_used AS remaining,
    v_profile.monthly_quota AS quota,
    v_profile.monthly_used AS used,
    COALESCE(v_subscription.plan, 'free') AS plan;
END;
$$ LANGUAGE plpgsql;

-- ===================================
-- 4.6 プロジェクト統計取得
-- ===================================

CREATE OR REPLACE FUNCTION get_project_stats(p_project_id UUID)
RETURNS TABLE (
  total_clips INT,
  completed_clips INT,
  selected_clips INT,
  total_duration DECIMAL,
  processing_time_seconds INT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::INT AS total_clips,
    COUNT(*) FILTER (WHERE status = 'completed')::INT AS completed_clips,
    COUNT(*) FILTER (WHERE is_selected = true)::INT AS selected_clips,
    COALESCE(SUM(duration), 0) AS total_duration,
    EXTRACT(EPOCH FROM (
      MAX(CASE WHEN status = 'completed' THEN updated_at END) -
      MIN(created_at)
    ))::INT AS processing_time_seconds
  FROM clips
  WHERE project_id = p_project_id;
END;
$$ LANGUAGE plpgsql;

-- ===================================
-- クエリ最適化: プロジェクト一覧取得関数
-- ===================================

CREATE OR REPLACE FUNCTION get_user_projects(p_user_id UUID, p_limit INT DEFAULT 20)
RETURNS TABLE (
  project projects,
  clip_count BIGINT,
  completed_clip_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.*,
    COUNT(c.id) AS clip_count,
    COUNT(c.id) FILTER (WHERE c.status = 'completed') AS completed_clip_count
  FROM projects p
  LEFT JOIN clips c ON p.id = c.project_id
  WHERE p.user_id = p_user_id
  GROUP BY p.id
  ORDER BY p.created_at DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;
