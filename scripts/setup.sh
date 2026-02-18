#!/usr/bin/env bash
# ============================================================
# ClipRemix セットアップスクリプト
# 使用方法: bash scripts/setup.sh
# ============================================================

set -euo pipefail

# カラー定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# プロジェクトルート（スクリプトの親ディレクトリ）
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# ============================================================
# ヘルパー関数
# ============================================================

print_header() {
  echo ""
  echo -e "${BOLD}${BLUE}============================================================${NC}"
  echo -e "${BOLD}${BLUE}  ClipRemix セットアップ${NC}"
  echo -e "${BOLD}${BLUE}============================================================${NC}"
  echo ""
}

print_step() {
  echo -e "${CYAN}[STEP]${NC} $1"
}

print_success() {
  echo -e "${GREEN}[OK]${NC} $1"
}

print_warning() {
  echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
  echo -e "${RED}[ERROR]${NC} $1"
}

print_info() {
  echo -e "${BLUE}[INFO]${NC} $1"
}

check_command() {
  local cmd="$1"
  local install_hint="$2"
  if ! command -v "$cmd" &>/dev/null; then
    print_error "$cmd が見つかりません。$install_hint"
    return 1
  fi
  print_success "$cmd: $(${cmd} --version 2>&1 | head -1)"
  return 0
}

# ============================================================
# 依存関係チェック
# ============================================================

check_dependencies() {
  print_step "依存関係を確認中..."
  echo ""

  local missing=0

  # Node.js
  if ! check_command "node" "https://nodejs.org からインストールしてください"; then
    missing=$((missing + 1))
  fi

  # pnpm
  if ! check_command "pnpm" "npm install -g pnpm でインストールしてください"; then
    missing=$((missing + 1))
  fi

  # Supabase CLI
  if ! check_command "supabase" "brew install supabase/tap/supabase または https://supabase.com/docs/guides/cli からインストールしてください"; then
    missing=$((missing + 1))
  fi

  # Docker
  if ! check_command "docker" "https://docs.docker.com/get-docker/ からインストールしてください"; then
    missing=$((missing + 1))
  fi

  # Docker が起動しているか確認
  if command -v docker &>/dev/null; then
    if ! docker info &>/dev/null 2>&1; then
      print_error "Docker が起動していません。Docker Desktop を起動してから再実行してください。"
      missing=$((missing + 1))
    else
      print_success "Docker: 起動中"
    fi
  fi

  # FFmpeg（オプション）
  if ! command -v ffmpeg &>/dev/null; then
    print_warning "ffmpeg が見つかりません（オプション）。brew install ffmpeg でインストールできます。"
  else
    print_success "ffmpeg: $(ffmpeg -version 2>&1 | head -1)"
  fi

  echo ""

  if [ "$missing" -gt 0 ]; then
    print_error "$missing 個の必須依存関係が不足しています。インストール後に再実行してください。"
    exit 1
  fi

  print_success "全ての必須依存関係が揃っています"
}

# ============================================================
# Node.js 依存関係インストール
# ============================================================

install_node_deps() {
  print_step "Node.js 依存関係をインストール中..."
  cd "$PROJECT_ROOT"

  if pnpm install; then
    print_success "pnpm install 完了"
  else
    print_error "pnpm install に失敗しました"
    exit 1
  fi
}

# ============================================================
# Supabase ローカル起動
# ============================================================

start_supabase() {
  print_step "Supabase ローカル環境を起動中..."
  cd "$PROJECT_ROOT"

  # すでに起動しているか確認
  if supabase status &>/dev/null 2>&1; then
    print_warning "Supabase はすでに起動しています"
    supabase status
    return 0
  fi

  if supabase start; then
    print_success "Supabase 起動完了"
  else
    print_error "Supabase の起動に失敗しました"
    print_info "Docker が起動しているか確認してください: docker info"
    exit 1
  fi
}

# ============================================================
# マイグレーション実行
# ============================================================

run_migrations() {
  print_step "データベースマイグレーションを実行中..."
  cd "$PROJECT_ROOT"

  local migration_dir="$PROJECT_ROOT/supabase/migrations"
  local migration_count
  migration_count=$(ls "$migration_dir"/*.sql 2>/dev/null | wc -l | tr -d ' ')

  if [ "$migration_count" -eq 0 ]; then
    print_warning "マイグレーションファイルが見つかりません: $migration_dir"
    return 0
  fi

  print_info "$migration_count 個のマイグレーションファイルを検出"

  if supabase db reset --linked=false 2>/dev/null || supabase db reset; then
    print_success "マイグレーション完了（$migration_count ファイル適用）"
  else
    print_error "マイグレーションに失敗しました"
    print_info "supabase/migrations/ 内の SQL ファイルを確認してください"
    exit 1
  fi
}

# ============================================================
# シードデータ投入
# ============================================================

run_seed() {
  print_step "シードデータを投入中..."
  cd "$PROJECT_ROOT"

  if [ -f "$PROJECT_ROOT/supabase/seed.sql" ]; then
    if supabase db seed; then
      print_success "シードデータ投入完了"
    else
      print_warning "シードデータの投入に失敗しました（スキップします）"
    fi
  else
    print_info "supabase/seed.sql が存在しないためシードをスキップ"
  fi
}

# ============================================================
# 環境変数設定
# ============================================================

setup_env() {
  print_step "環境変数を確認中..."
  cd "$PROJECT_ROOT"

  if [ -f "$PROJECT_ROOT/.env.local" ]; then
    print_success ".env.local が存在します（スキップ）"
    return 0
  fi

  print_warning ".env.local が見つかりません"
  print_info "環境変数を生成します..."

  # Supabase のローカル接続情報を取得
  local supabase_url="http://127.0.0.1:54321"
  local anon_key=""
  local service_key=""

  if command -v supabase &>/dev/null && supabase status &>/dev/null 2>&1; then
    anon_key=$(supabase status 2>/dev/null | grep "anon key" | awk '{print $NF}' || echo "")
    service_key=$(supabase status 2>/dev/null | grep "service_role key" | awk '{print $NF}' || echo "")
  fi

  if [ -z "$anon_key" ]; then
    print_info "Supabase の接続情報を取得できませんでした。手動で .env.local を設定してください。"
    bash "$PROJECT_ROOT/scripts/setup-env.sh"
  else
    cat > "$PROJECT_ROOT/.env.local" << EOF
# ============================================================
# ClipRemix 環境変数 (ローカル開発)
# 生成日: $(date '+%Y-%m-%d %H:%M:%S')
# ============================================================

# Supabase (ローカル)
NEXT_PUBLIC_SUPABASE_URL=${supabase_url}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${anon_key}
SUPABASE_SERVICE_ROLE_KEY=${service_key}

# AI APIs (要設定)
ANTHROPIC_API_KEY=your_anthropic_api_key_here
OPENAI_API_KEY=your_openai_api_key_here

# AWS S3 (要設定)
AWS_REGION=ap-northeast-1
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_S3_BUCKET=clipremix-dev

# Redis (BullMQ)
REDIS_URL=redis://localhost:6379

# Stripe (要設定)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
EOF
    print_success ".env.local を生成しました"
    print_warning "ANTHROPIC_API_KEY、OPENAI_API_KEY、AWS、Stripe の設定を .env.local に入力してください"
  fi
}

# ============================================================
# 動作確認
# ============================================================

verify_setup() {
  print_step "セットアップを検証中..."
  echo ""

  local ok=0
  local warn=0

  # Supabase ステータス確認
  if supabase status &>/dev/null 2>&1; then
    print_success "Supabase: 起動中"
    ok=$((ok + 1))
  else
    print_warning "Supabase: 未起動"
    warn=$((warn + 1))
  fi

  # .env.local 確認
  if [ -f "$PROJECT_ROOT/.env.local" ]; then
    print_success ".env.local: 存在"
    ok=$((ok + 1))
  else
    print_warning ".env.local: 未設定"
    warn=$((warn + 1))
  fi

  # node_modules 確認
  if [ -d "$PROJECT_ROOT/node_modules" ]; then
    print_success "node_modules: インストール済み"
    ok=$((ok + 1))
  else
    print_warning "node_modules: 未インストール"
    warn=$((warn + 1))
  fi

  echo ""
  print_info "検証結果: ${ok} OK, ${warn} 警告"
}

# ============================================================
# 完了メッセージ
# ============================================================

print_completion() {
  echo ""
  echo -e "${BOLD}${GREEN}============================================================${NC}"
  echo -e "${BOLD}${GREEN}  セットアップ完了！${NC}"
  echo -e "${BOLD}${GREEN}============================================================${NC}"
  echo ""
  echo -e "${BOLD}次のステップ:${NC}"
  echo ""
  echo -e "  1. .env.local に API キーを設定してください"
  echo -e "     ${YELLOW}vi .env.local${NC}"
  echo ""
  echo -e "  2. 開発サーバーを起動:"
  echo -e "     ${CYAN}pnpm dev${NC}"
  echo ""
  echo -e "  3. Worker を起動（別ターミナル）:"
  echo -e "     ${CYAN}pnpm build:worker && pnpm start:worker${NC}"
  echo ""
  echo -e "  4. ブラウザで開く:"
  echo -e "     ${CYAN}http://localhost:3000${NC}"
  echo ""
  echo -e "  5. Supabase Studio:"
  echo -e "     ${CYAN}http://127.0.0.1:54323${NC}"
  echo ""
}

# ============================================================
# メイン処理
# ============================================================

main() {
  print_header

  # オプション解析
  local skip_deps=false
  local skip_supabase=false
  local skip_migrate=false

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --skip-deps)      skip_deps=true ;;
      --skip-supabase)  skip_supabase=true ;;
      --skip-migrate)   skip_migrate=true ;;
      --help|-h)
        echo "使用方法: bash scripts/setup.sh [オプション]"
        echo ""
        echo "オプション:"
        echo "  --skip-deps      依存関係チェックをスキップ"
        echo "  --skip-supabase  Supabase 起動をスキップ"
        echo "  --skip-migrate   マイグレーションをスキップ"
        echo "  --help           このヘルプを表示"
        exit 0
        ;;
      *)
        print_warning "不明なオプション: $1"
        ;;
    esac
    shift
  done

  cd "$PROJECT_ROOT"

  # 各ステップを実行
  [[ "$skip_deps" == "false" ]] && check_dependencies
  install_node_deps
  [[ "$skip_supabase" == "false" ]] && start_supabase
  [[ "$skip_migrate" == "false" ]] && run_migrations
  run_seed
  setup_env
  verify_setup
  print_completion
}

main "$@"
