import { NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// 認証不要のパス
const PUBLIC_PATHS = [
  "/",
  "/login",
  "/signup",
  "/auth/callback",
];

// 認証済みユーザーがアクセスすべきでないパス（ログイン・サインアップ画面など）
const AUTH_PATHS = ["/login", "/signup"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // セッション更新 & ユーザー取得
  const { supabaseResponse, user } = await updateSession(request);

  // 認証済みユーザーが /login, /signup にアクセスした場合はダッシュボードへリダイレクト
  if (user && AUTH_PATHS.some((path) => pathname.startsWith(path))) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // 未認証ユーザーが保護されたルートにアクセスした場合はログインページへリダイレクト
  const isPublicPath = PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith("/auth/"));
  if (!user && !isPublicPath) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * 以下を除くすべてのリクエストにマッチ:
     * - _next/static (静的ファイル)
     * - _next/image (画像最適化ファイル)
     * - favicon.ico
     * - 画像ファイル拡張子
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
