#!/usr/bin/env bash
# ============================================================
# ClipRemix シードデータ投入スクリプト
# 使用方法: bash scripts/seed.sh [オプション]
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

# ============================================================
# ヘルパー関数
# ============================================================

print_step() { echo -e "${CYAN}[STEP]${NC} $1"; }
print_success() { echo -e "${GREEN}[OK]${NC} $1"; }
print_warning() { echo -e "${YELLOW}[WARN]${NC} $1"; }
print_error() { echo -e "${RED}[ERROR]${NC} $1"; }
print_info() { echo -e "${BLUE}[INFO]${NC} $1"; }

# ============================================================
# Supabase 接続確認
# ============================================================

check_supabase() {
  print_step "Supabase の接続を確認中..."

  if ! command -v supabase &>/dev/null; then
    print_error "Supabase CLI が見つかりません"
    exit 1
  fi

  if ! supabase status &>/dev/null 2>&1; then
    print_error "Supabase が起動していません"
    print_info "supabase start で起動してください"
    exit 1
  fi

  print_success "Supabase: 起動中"
}

# ============================================================
# DB 接続情報取得
# ============================================================

get_db_url() {
  # Supabase ローカルのデフォルト DB URL
  local db_url="postgresql://postgres:postgres@127.0.0.1:54322/postgres"

  # supabase status から取得を試みる
  if supabase status &>/dev/null 2>&1; then
    local status_db_url
    status_db_url=$(supabase status 2>/dev/null | grep "DB URL" | awk '{print $NF}' || echo "")
    if [ -n "$status_db_url" ]; then
      db_url="$status_db_url"
    fi
  fi

  echo "$db_url"
}

# ============================================================
# シードデータ実行
# ============================================================

run_seed_file() {
  local seed_file="$1"
  local db_url
  db_url=$(get_db_url)

  print_step "$(basename "$seed_file") を実行中..."

  if command -v psql &>/dev/null; then
    if psql "$db_url" -f "$seed_file" -v ON_ERROR_STOP=1; then
      print_success "$(basename "$seed_file") 完了"
    else
      print_error "$(basename "$seed_file") の実行に失敗しました"
      return 1
    fi
  else
    # psql がない場合は supabase db seed を使用
    print_warning "psql が見つかりません。supabase db seed を使用します。"
    if supabase db seed; then
      print_success "シード完了"
    else
      print_error "シードに失敗しました"
      return 1
    fi
  fi
}

# ============================================================
# style_presets シード
# ============================================================

seed_style_presets() {
  print_step "style_presets の確認中..."
  local db_url
  db_url=$(get_db_url)

  if command -v psql &>/dev/null; then
    local count
    count=$(psql "$db_url" -t -c "SELECT COUNT(*) FROM style_presets;" 2>/dev/null | tr -d ' ' || echo "0")
    print_info "現在の style_presets: ${count} 件"

    if [ "$count" -gt "0" ]; then
      echo -n "  style_presets にデータが存在します。リセットしますか？ (y/N): "
      read -r reset_confirm
      if [[ ! "$reset_confirm" =~ ^[Yy]$ ]]; then
        print_info "style_presets のシードをスキップ"
        return 0
      fi
      psql "$db_url" -c "TRUNCATE style_presets CASCADE;" &>/dev/null || true
    fi
  fi

  run_seed_file "$PROJECT_ROOT/supabase/seed.sql"
}

# ============================================================
# テストユーザー作成（開発用）
# ============================================================

seed_test_user() {
  print_step "テストユーザーを確認中..."
  local db_url
  db_url=$(get_db_url)

  if ! command -v psql &>/dev/null; then
    print_warning "psql が見つかりません。テストユーザーのセットアップをスキップします。"
    return 0
  fi

  local user_count
  user_count=$(psql "$db_url" -t -c "SELECT COUNT(*) FROM auth.users WHERE email = 'test@clipremix.dev';" 2>/dev/null | tr -d ' ' || echo "0")

  if [ "$user_count" -gt "0" ]; then
    print_info "テストユーザーは既に存在します (test@clipremix.dev)"
    return 0
  fi

  print_info "テストユーザーを作成中..."
  psql "$db_url" << 'SQL' || print_warning "テストユーザーの作成をスキップ"
-- テストユーザー (パスワード: Password123!)
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  role,
  aud
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'test@clipremix.dev',
  crypt('Password123!', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"display_name":"テストユーザー"}',
  false,
  'authenticated',
  'authenticated'
) ON CONFLICT (email) DO NOTHING;
SQL

  print_success "テストユーザー: test@clipremix.dev / Password123!"
}

# ============================================================
# メイン処理
# ============================================================

main() {
  echo ""
  echo -e "${BOLD}${BLUE}============================================================${NC}"
  echo -e "${BOLD}${BLUE}  ClipRemix シードデータ投入${NC}"
  echo -e "${BOLD}${BLUE}============================================================${NC}"
  echo ""

  local mode="all"
  local include_test_user=false

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --presets-only)    mode="presets" ;;
      --test-user)       include_test_user=true ;;
      --reset)
        print_warning "全シードデータをリセットします"
        echo -n "続行しますか？ (y/N): "
        read -r confirm
        [[ "$confirm" =~ ^[Yy]$ ]] || { echo "キャンセル"; exit 0; }
        mode="reset"
        ;;
      --help|-h)
        echo "使用方法: bash scripts/seed.sh [オプション]"
        echo ""
        echo "オプション:"
        echo "  --presets-only  style_presets のみ投入"
        echo "  --test-user     テストユーザーを作成（開発用）"
        echo "  --reset         全データをリセットして再投入"
        echo "  --help          このヘルプを表示"
        exit 0
        ;;
      *)
        print_warning "不明なオプション: $1"
        ;;
    esac
    shift
  done

  check_supabase

  case "$mode" in
    presets)
      seed_style_presets
      ;;
    reset)
      local db_url
      db_url=$(get_db_url)
      if command -v psql &>/dev/null; then
        print_step "データをリセット中..."
        psql "$db_url" -c "TRUNCATE style_presets CASCADE;" &>/dev/null || true
        print_success "リセット完了"
      fi
      seed_style_presets
      ;;
    all|*)
      seed_style_presets
      if [ "$include_test_user" = "true" ]; then
        seed_test_user
      fi
      ;;
  esac

  echo ""
  print_success "シードデータ投入完了"
  echo ""
  echo -e "${BLUE}確認コマンド:${NC}"
  local db_url
  db_url=$(get_db_url)
  echo -e "  psql \"${db_url}\" -c \"SELECT id, name, is_premium FROM style_presets ORDER BY sort_order;\""
  echo ""
}

main "$@"
