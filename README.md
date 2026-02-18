# ClipRemix

AI動画クリップツール

## 概要

YouTube動画から自動的にハイライトを抽出し、ショート動画を生成するサービス。字幕や効果音の自動追加も可能。

## 技術スタック

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- **AI**: Whisper API（文字起こし）、Claude API（ハイライト検出）
- **Video**: FFmpeg (WebAssembly)、Web Video API
- **Queue**: Supabase Edge Functions + pg_cron

## カラーテーマ

- Primary: `#8B5CF6` (Violet)
- Secondary: `#F59E0B` (Amber)

## 設計ドキュメント

- [データベース設計](../../knowledge/ideas/projects/clipremix/database-design.md)
- [API設計](../../knowledge/ideas/projects/clipremix/api-design.md)
- [UI設計](../../knowledge/ideas/projects/clipremix/ui-design.md)
- [アーキテクチャ](../../knowledge/ideas/projects/clipremix/architecture.md)
- [技術仕様](../../knowledge/ideas/projects/clipremix/tech-spec.md)

## 開発状況

- [x] プロジェクトセットアップ（Next.js 15 + TypeScript + Tailwind）
- [x] Supabase初期設定
- [x] データベースマイグレーション（7ファイル）
- [x] 認証機能（Email/Password, Google OAuth, Magic Link）
- [x] ダッシュボードUI
- [x] プロジェクト管理API
- [x] エディターページ（動画プレーヤー、タイムライン、クリップ編集）
- [x] Worker基盤（BullMQ + FFmpeg）
- [x] Whisper文字起こし連携
- [x] Claude AIハイライト検出
- [x] FFmpeg動画編集（クリップ生成）
- [x] エクスポート機能
- [x] ランディングページ・料金ページ
- [ ] Stripe決済連携（設定待ち）
- [ ] 本番デプロイ

## 起動方法

```bash
cd projects/clipremix
pnpm install
pnpm dev
```

## ライセンス

Private
