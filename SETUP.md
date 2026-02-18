# ClipRemix セットアップガイド

## 目次

1. [クイックスタート](#クイックスタート)
2. [前提条件](#前提条件)
3. [ローカル開発環境](#ローカル開発環境)
4. [環境変数](#環境変数)
5. [データベース操作](#データベース操作)
6. [Worker 起動](#worker-起動)
7. [本番デプロイ](#本番デプロイ)
8. [トラブルシューティング](#トラブルシューティング)

---

## クイックスタート

```bash
# 1. 依存関係インストール + Supabase 起動 + マイグレーション実行
pnpm setup

# 2. 環境変数を設定
pnpm setup:env

# 3. 開発サーバー起動
pnpm dev
```

ブラウザで http://localhost:3000 を開く。

---

## 前提条件

### 必須ツール

| ツール | バージョン | インストール |
|--------|-----------|-------------|
| Node.js | 20.x 以上 | https://nodejs.org |
| pnpm | 9.x 以上 | `npm install -g pnpm` |
| Supabase CLI | 最新版 | `brew install supabase/tap/supabase` |
| Docker Desktop | 最新版 | https://docs.docker.com/get-docker/ |

### オプション

| ツール | 用途 | インストール |
|--------|------|-------------|
| FFmpeg | 動画処理（ローカルテスト用） | `brew install ffmpeg` |
| Redis | BullMQ キュー（Worker 用） | `brew install redis` |
| psql | DB 直接操作 | `brew install postgresql` |

### 依存関係チェック

```bash
node --version    # v20.x.x
pnpm --version    # 9.x.x
supabase --version
docker --version
docker info       # Docker が起動していることを確認
```

---

## ローカル開発環境

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd projects/clipremix
```

### 2. Node.js 依存関係インストール

```bash
pnpm install
```

### 3. Supabase ローカル起動

```bash
pnpm db:start
# または
supabase start
```

起動後、以下の情報が表示されます:

```
API URL:     http://127.0.0.1:54321
DB URL:      postgresql://postgres:postgres@127.0.0.1:54322/postgres
Studio URL:  http://127.0.0.1:54323
anon key:    eyJ...（ここをコピーして環境変数に設定）
service_role key: eyJ...（ここをコピーして環境変数に設定）
```

### 4. データベースマイグレーション実行

```bash
pnpm db:reset
# または
supabase db reset
```

マイグレーションファイル（`supabase/migrations/`）が順番に実行されます:

- `001_initial_schema.sql` - profiles, subscriptions テーブル
- `002_projects.sql` - projects テーブル
- `003_clips.sql` - clips テーブル
- `004_jobs.sql` - jobs テーブル
- `005_style_presets.sql` - style_presets テーブル
- `006_rls_policies.sql` - Row Level Security ポリシー
- `007_functions.sql` - DB 関数・トリガー

### 5. シードデータ投入

```bash
pnpm db:seed
# または
bash scripts/seed.sh
```

style_presets に 8 種類のプリセットが投入されます。

### 6. 環境変数設定

```bash
pnpm setup:env
```

対話的に `.env.local` を生成します。または手動で作成:

```bash
cp .env.example .env.local  # .env.example がある場合
vi .env.local
```

### 7. 開発サーバー起動

```bash
pnpm dev
```

http://localhost:3000 でアクセス可能。

---

## 環境変数

### 必須

| 変数名 | 説明 | 取得先 |
|--------|------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase API URL | `supabase status` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 公開キー | `supabase status` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase サービスキー（秘密） | `supabase status` |
| `ANTHROPIC_API_KEY` | Claude AI API キー | https://console.anthropic.com |
| `OPENAI_API_KEY` | Whisper 文字起こし API キー | https://platform.openai.com |
| `AWS_REGION` | S3 リージョン | AWS Console |
| `AWS_ACCESS_KEY_ID` | AWS アクセスキー | AWS Console > IAM |
| `AWS_SECRET_ACCESS_KEY` | AWS シークレットキー | AWS Console > IAM |
| `AWS_S3_BUCKET` | S3 バケット名 | AWS Console > S3 |
| `REDIS_URL` | Redis 接続 URL | ローカル: `redis://localhost:6379` |

### 決済（Stripe）

| 変数名 | 説明 | 取得先 |
|--------|------|--------|
| `STRIPE_SECRET_KEY` | Stripe シークレットキー | https://dashboard.stripe.com/apikeys |
| `STRIPE_WEBHOOK_SECRET` | Stripe Webhook シークレット | Stripe Dashboard > Webhooks |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe 公開キー | https://dashboard.stripe.com/apikeys |

### .env.local サンプル

```env
# Supabase (ローカル)
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# AI
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...

# AWS S3
AWS_REGION=ap-northeast-1
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=clipremix-dev

# Redis
REDIS_URL=redis://localhost:6379

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## データベース操作

### よく使うコマンド

```bash
# Supabase 起動・停止
pnpm db:start      # 起動
pnpm db:stop       # 停止
pnpm db:status     # 状態確認

# マイグレーション
pnpm db:reset      # DB をリセットして全マイグレーション再実行
pnpm db:migrate    # 新しいマイグレーションのみ実行

# シードデータ
pnpm db:seed                              # style_presets シード
bash scripts/seed.sh --test-user          # テストユーザーも作成
bash scripts/seed.sh --presets-only       # プリセットのみ
bash scripts/seed.sh --reset              # リセットして再投入

# Studio（Web UI）
pnpm db:studio     # http://127.0.0.1:54323 を開く
```

### 直接 SQL 実行

```bash
# DB URL 取得
supabase status | grep "DB URL"

# psql で接続
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres"

# クエリ例
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" \
  -c "SELECT name, is_premium FROM style_presets ORDER BY sort_order;"
```

### 新規マイグレーション作成

```bash
supabase migration new <migration-name>
# supabase/migrations/YYYYMMDDHHMMSS_<migration-name>.sql が生成される
```

---

## Worker 起動

動画処理 Worker（BullMQ + FFmpeg）を起動します。

### Redis 起動（ローカル）

```bash
# macOS (Homebrew)
brew services start redis

# 動作確認
redis-cli ping  # PONG と返ればOK
```

### Worker ビルド・起動

```bash
# TypeScript をコンパイル
pnpm build:worker

# Worker 起動（別ターミナル）
pnpm start:worker
```

### Worker 動作確認

```bash
# Redis のキュー確認
redis-cli llen bull:video-processing:wait
redis-cli llen bull:video-processing:active
```

---

## 本番デプロイ

### 1. Supabase プロジェクト作成

1. https://supabase.com/dashboard で新規プロジェクト作成
2. プロジェクト設定 > General > Reference ID をメモ
3. `supabase link --project-ref <project-id>` で接続

### 2. マイグレーション適用

```bash
# Supabase クラウドにマイグレーション適用
supabase db push

# シードデータ適用（本番環境）
supabase db seed --linked
```

### 3. 環境変数設定（Vercel）

```bash
# Vercel CLI でまとめて設定
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add ANTHROPIC_API_KEY production
vercel env add OPENAI_API_KEY production
# ... (他の変数も同様に設定)
```

または Vercel Dashboard > Settings > Environment Variables から GUI で設定。

### 4. Vercel デプロイ

```bash
# 初回デプロイ
vercel

# 本番デプロイ
vercel --prod
```

### 5. Stripe Webhook 設定

1. Stripe Dashboard > Developers > Webhooks
2. エンドポイント URL: `https://your-app.vercel.app/api/stripe-webhook`
3. イベント選択:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Webhook シークレットを `STRIPE_WEBHOOK_SECRET` に設定

### 6. Supabase Auth URL 設定

Supabase Dashboard > Authentication > URL Configuration:

- Site URL: `https://your-app.vercel.app`
- Redirect URLs に追加:
  - `https://your-app.vercel.app/**`
  - `https://your-app.vercel.app/auth/callback`

---

## トラブルシューティング

### Supabase が起動しない

```bash
# Docker が起動しているか確認
docker info

# ポートが使用中の場合
lsof -i :54321  # API ポート
lsof -i :54322  # DB ポート
lsof -i :54323  # Studio ポート

# Supabase を完全にリセット
supabase stop --no-backup
supabase start
```

### マイグレーションエラー

```bash
# エラーの詳細確認
supabase db reset 2>&1 | head -50

# マイグレーションファイルを個別に確認
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" \
  -f supabase/migrations/001_initial_schema.sql
```

### 環境変数が読み込まれない

```bash
# .env.local の存在確認
ls -la .env.local

# Next.js サーバーを再起動（変更後は必ず再起動）
# Ctrl+C でサーバーを停止してから
pnpm dev
```

### Redis 接続エラー

```bash
# Redis の起動確認
redis-cli ping

# macOS (Homebrew) での起動
brew services start redis

# または直接起動
redis-server
```

### API キーが無効

```bash
# Anthropic API キー確認
curl -H "x-api-key: $ANTHROPIC_API_KEY" \
     -H "anthropic-version: 2023-06-01" \
     https://api.anthropic.com/v1/models

# OpenAI API キー確認
curl -H "Authorization: Bearer $OPENAI_API_KEY" \
     https://api.openai.com/v1/models
```

### pnpm install が失敗する

```bash
# キャッシュクリア
pnpm store prune

# node_modules を削除して再インストール
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

---

## 開発参考情報

### ポート一覧

| サービス | URL |
|---------|-----|
| Next.js | http://localhost:3000 |
| Supabase API | http://127.0.0.1:54321 |
| Supabase DB | postgresql://postgres:postgres@127.0.0.1:54322/postgres |
| Supabase Studio | http://127.0.0.1:54323 |
| Supabase Inbucket (メール) | http://127.0.0.1:54324 |
| Redis | redis://localhost:6379 |

### ディレクトリ構成

```
clipremix/
├── src/
│   ├── app/           # Next.js App Router
│   ├── components/    # React コンポーネント
│   ├── hooks/         # カスタムフック
│   ├── lib/           # ライブラリ設定
│   ├── stores/        # Zustand ストア
│   ├── types/         # TypeScript 型定義
│   └── worker/        # BullMQ Worker
├── supabase/
│   ├── migrations/    # DB マイグレーション
│   ├── seed.sql       # シードデータ
│   └── config.toml    # Supabase 設定
├── scripts/
│   ├── setup.sh       # メインセットアップ
│   ├── setup-env.sh   # 環境変数生成
│   └── seed.sh        # シードデータ投入
└── public/            # 静的ファイル
```
