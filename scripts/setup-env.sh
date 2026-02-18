#!/usr/bin/env bash
# ============================================================
# ClipRemix 環境変数生成スクリプト
# 使用方法: bash scripts/setup-env.sh
# ============================================================

set -euo pipefail

# カラー定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$PROJECT_ROOT/.env.local"

# ============================================================
# ヘルパー関数
# ============================================================

print_header() {
  echo ""
  echo -e "${BOLD}${BLUE}============================================================${NC}"
  echo -e "${BOLD}${BLUE}  ClipRemix 環境変数セットアップ${NC}"
  echo -e "${BOLD}${BLUE}============================================================${NC}"
  echo ""
}

print_section() {
  echo ""
  echo -e "${BOLD}${CYAN}--- $1 ---${NC}"
}

prompt_value() {
  local key="$1"
  local description="$2"
  local default_value="${3:-}"
  local is_secret="${4:-false}"

  if [ -n "$default_value" ]; then
    echo -e "${YELLOW}  $description${NC}"
    echo -n "  $key [${default_value}]: "
  else
    echo -e "${YELLOW}  $description${NC}"
    echo -n "  $key: "
  fi

  local value=""
  if [ "$is_secret" = "true" ]; then
    read -rs value
    echo ""
  else
    read -r value
  fi

  # 空入力の場合はデフォルト値を使用
  if [ -z "$value" ] && [ -n "$default_value" ]; then
    value="$default_value"
  fi

  echo "$value"
}

# ============================================================
# Supabase 接続情報取得
# ============================================================

get_supabase_info() {
  local supabase_url="http://127.0.0.1:54321"
  local anon_key=""
  local service_key=""

  if command -v supabase &>/dev/null; then
    if supabase status &>/dev/null 2>&1; then
      local status_output
      status_output=$(supabase status 2>/dev/null)
      anon_key=$(echo "$status_output" | grep "anon key" | awk '{print $NF}' || echo "")
      service_key=$(echo "$status_output" | grep "service_role key" | awk '{print $NF}' || echo "")

      local api_url
      api_url=$(echo "$status_output" | grep "API URL" | awk '{print $NF}' || echo "")
      if [ -n "$api_url" ]; then
        supabase_url="$api_url"
      fi
    fi
  fi

  echo "${supabase_url}|${anon_key}|${service_key}"
}

# ============================================================
# メイン処理
# ============================================================

main() {
  print_header

  # 既存ファイルの確認
  if [ -f "$ENV_FILE" ]; then
    echo -e "${YELLOW}[WARN]${NC} .env.local が既に存在します。"
    echo -n "上書きしますか？ (y/N): "
    read -r overwrite
    if [[ ! "$overwrite" =~ ^[Yy]$ ]]; then
      echo "キャンセルしました。"
      exit 0
    fi
    cp "$ENV_FILE" "${ENV_FILE}.backup.$(date '+%Y%m%d%H%M%S')"
    echo -e "${GREEN}[OK]${NC} バックアップを作成しました: ${ENV_FILE}.backup.*"
  fi

  # Supabase 情報を自動取得
  echo -e "${BLUE}[INFO]${NC} Supabase の接続情報を取得中..."
  local supabase_info
  supabase_info=$(get_supabase_info)
  local auto_supabase_url auto_anon_key auto_service_key
  auto_supabase_url=$(echo "$supabase_info" | cut -d'|' -f1)
  auto_anon_key=$(echo "$supabase_info" | cut -d'|' -f2)
  auto_service_key=$(echo "$supabase_info" | cut -d'|' -f3)

  if [ -n "$auto_anon_key" ]; then
    echo -e "${GREEN}[OK]${NC} Supabase ローカル接続情報を自動取得しました"
  else
    echo -e "${YELLOW}[WARN]${NC} Supabase が起動していません。手動で入力してください。"
  fi

  # ============================================================
  # 対話的入力
  # ============================================================

  print_section "Supabase 設定"
  echo -e "  ${BLUE}Supabase ローカル Studio: http://127.0.0.1:54323${NC}"

  local supabase_url
  supabase_url=$(prompt_value "NEXT_PUBLIC_SUPABASE_URL" "Supabase API URL" "$auto_supabase_url")

  local anon_key
  if [ -n "$auto_anon_key" ]; then
    anon_key=$(prompt_value "NEXT_PUBLIC_SUPABASE_ANON_KEY" "Supabase Anon Key (自動取得済み)" "$auto_anon_key")
  else
    anon_key=$(prompt_value "NEXT_PUBLIC_SUPABASE_ANON_KEY" "Supabase Anon Key (supabase status で確認)")
  fi

  local service_key
  if [ -n "$auto_service_key" ]; then
    service_key=$(prompt_value "SUPABASE_SERVICE_ROLE_KEY" "Supabase Service Role Key (自動取得済み)" "$auto_service_key" "true")
  else
    service_key=$(prompt_value "SUPABASE_SERVICE_ROLE_KEY" "Supabase Service Role Key (supabase status で確認)" "" "true")
  fi

  print_section "Anthropic API (Claude AI)"
  echo -e "  ${BLUE}取得先: https://console.anthropic.com/account/keys${NC}"
  local anthropic_key
  anthropic_key=$(prompt_value "ANTHROPIC_API_KEY" "Anthropic API Key" "" "true")

  print_section "OpenAI API (Whisper 文字起こし)"
  echo -e "  ${BLUE}取得先: https://platform.openai.com/api-keys${NC}"
  local openai_key
  openai_key=$(prompt_value "OPENAI_API_KEY" "OpenAI API Key" "" "true")

  print_section "AWS S3 (動画ストレージ)"
  echo -e "  ${BLUE}取得先: AWS Console > IAM > Access Keys${NC}"
  local aws_region aws_access_key aws_secret_key aws_bucket
  aws_region=$(prompt_value "AWS_REGION" "AWS リージョン" "ap-northeast-1")
  aws_access_key=$(prompt_value "AWS_ACCESS_KEY_ID" "AWS Access Key ID")
  aws_secret_key=$(prompt_value "AWS_SECRET_ACCESS_KEY" "AWS Secret Access Key" "" "true")
  aws_bucket=$(prompt_value "AWS_S3_BUCKET" "S3 バケット名" "clipremix-dev")

  print_section "Redis (BullMQ キュー)"
  echo -e "  ${BLUE}ローカル: redis://localhost:6379 / Upstash: https://upstash.com${NC}"
  local redis_url
  redis_url=$(prompt_value "REDIS_URL" "Redis URL" "redis://localhost:6379")

  print_section "Stripe 決済"
  echo -e "  ${BLUE}取得先: https://dashboard.stripe.com/apikeys${NC}"
  local stripe_secret stripe_webhook stripe_publishable
  stripe_secret=$(prompt_value "STRIPE_SECRET_KEY" "Stripe Secret Key (sk_test_...)" "" "true")
  stripe_webhook=$(prompt_value "STRIPE_WEBHOOK_SECRET" "Stripe Webhook Secret (whsec_...)" "" "true")
  stripe_publishable=$(prompt_value "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY" "Stripe Publishable Key (pk_test_...)")

  print_section "アプリ設定"
  local app_url
  app_url=$(prompt_value "NEXT_PUBLIC_APP_URL" "アプリ URL" "http://localhost:3000")

  # ============================================================
  # .env.local 生成
  # ============================================================

  cat > "$ENV_FILE" << EOF
# ============================================================
# ClipRemix 環境変数 (ローカル開発)
# 生成日: $(date '+%Y-%m-%d %H:%M:%S')
# このファイルは .gitignore に含まれています
# ============================================================

# ----------------------------------------------------------
# Supabase
# ローカル Studio: http://127.0.0.1:54323
# ----------------------------------------------------------
NEXT_PUBLIC_SUPABASE_URL=${supabase_url}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${anon_key}
SUPABASE_SERVICE_ROLE_KEY=${service_key}

# ----------------------------------------------------------
# AI APIs
# ----------------------------------------------------------
ANTHROPIC_API_KEY=${anthropic_key}
OPENAI_API_KEY=${openai_key}

# ----------------------------------------------------------
# AWS S3 (動画ストレージ)
# ----------------------------------------------------------
AWS_REGION=${aws_region}
AWS_ACCESS_KEY_ID=${aws_access_key}
AWS_SECRET_ACCESS_KEY=${aws_secret_key}
AWS_S3_BUCKET=${aws_bucket}

# ----------------------------------------------------------
# Redis (BullMQ)
# ローカル: redis://localhost:6379
# Upstash:  rediss://:<password>@<host>:6380
# ----------------------------------------------------------
REDIS_URL=${redis_url}

# ----------------------------------------------------------
# Stripe
# ----------------------------------------------------------
STRIPE_SECRET_KEY=${stripe_secret}
STRIPE_WEBHOOK_SECRET=${stripe_webhook}
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=${stripe_publishable}

# ----------------------------------------------------------
# App
# ----------------------------------------------------------
NEXT_PUBLIC_APP_URL=${app_url}
NODE_ENV=development
EOF

  echo ""
  echo -e "${GREEN}[OK]${NC} .env.local を生成しました: $ENV_FILE"

  # 未設定項目の警告
  local warnings=0
  [[ -z "$anthropic_key" || "$anthropic_key" == "your_"* ]] && { echo -e "${YELLOW}[WARN]${NC} ANTHROPIC_API_KEY が未設定です"; warnings=$((warnings + 1)); }
  [[ -z "$openai_key" || "$openai_key" == "your_"* ]] && { echo -e "${YELLOW}[WARN]${NC} OPENAI_API_KEY が未設定です"; warnings=$((warnings + 1)); }
  [[ -z "$aws_access_key" || "$aws_access_key" == "your_"* ]] && { echo -e "${YELLOW}[WARN]${NC} AWS_ACCESS_KEY_ID が未設定です"; warnings=$((warnings + 1)); }
  [[ -z "$stripe_secret" || "$stripe_secret" == "sk_test_your"* ]] && { echo -e "${YELLOW}[WARN]${NC} STRIPE_SECRET_KEY が未設定です（Stripe 機能は無効）"; warnings=$((warnings + 1)); }

  if [ "$warnings" -gt 0 ]; then
    echo ""
    echo -e "${YELLOW}$warnings 個の API キーが未設定です。後で .env.local を編集して入力してください。${NC}"
  fi

  echo ""
  echo -e "${BOLD}次のステップ:${NC}"
  echo -e "  pnpm dev でサーバーを起動してください"
  echo ""
}

main "$@"
