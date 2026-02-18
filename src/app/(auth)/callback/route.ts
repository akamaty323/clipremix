import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  // エラーパラメータのチェック
  const error = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  if (error) {
    console.error("OAuth callback error:", error, errorDescription);
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(errorDescription ?? error)}`
    );
  }

  if (code) {
    const supabase = await createServerSupabase();

    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

    if (!exchangeError) {
      // リダイレクト先が外部URLでないことを確認（オープンリダイレクト対策）
      const redirectTo = next.startsWith("/") ? next : "/dashboard";
      return NextResponse.redirect(`${origin}${redirectTo}`);
    }

    console.error("Code exchange error:", exchangeError);
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(exchangeError.message)}`
    );
  }

  // code がない場合はログインページへ
  return NextResponse.redirect(`${origin}/login?error=missing_code`);
}
