-- ============================================================
-- 001_initial_schema.sql
-- profiles, subscriptions テーブル
-- ============================================================

-- ===================================
-- profiles
-- ===================================

CREATE TABLE profiles (
  -- Primary Key (auth.users.id と同一)
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

  -- 基本情報
  display_name TEXT,
  avatar_url TEXT,
  email TEXT NOT NULL,
  company_name TEXT,

  -- 利用量管理
  monthly_quota INT NOT NULL DEFAULT 3,          -- 月間クォータ（プランによる）
  monthly_used INT NOT NULL DEFAULT 0,           -- 今月の使用量
  quota_reset_at TIMESTAMPTZ,                    -- クォータリセット日時

  -- 設定（JSONB で柔軟に管理）
  settings JSONB NOT NULL DEFAULT '{
    "notifications": {
      "email_on_complete": true,
      "email_on_error": true,
      "weekly_digest": false
    },
    "default_target_duration": 60,
    "default_target_count": 5,
    "default_add_subtitles": true,
    "default_subtitle_style": "default",
    "language": "ja"
  }'::jsonb,

  -- メタデータ
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX idx_profiles_email ON profiles(email);

-- ===================================
-- subscriptions
-- ===================================

CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- プラン情報
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'business', 'enterprise')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'trialing', 'paused')),

  -- Stripe連携
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT UNIQUE,
  stripe_price_id TEXT,

  -- 期間
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT false,
  canceled_at TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,

  -- メタデータ
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- インデックス
CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe ON subscriptions(stripe_subscription_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status) WHERE status = 'active';
