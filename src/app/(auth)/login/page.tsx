import type { Metadata } from "next";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "@/components/auth/login-form";
import { SocialLoginButtons } from "@/components/auth/social-login-buttons";

export const metadata: Metadata = {
  title: "ログイン - ClipRemix",
  description: "ClipRemix アカウントにログイン",
};

export default function LoginPage() {
  return (
    <Card className="bg-slate-900 border-slate-800 shadow-2xl">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-2xl font-bold text-white text-center">
          ログイン
        </CardTitle>
        <CardDescription className="text-slate-400 text-center">
          アカウントにログインして動画クリップを作成しましょう
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* ソーシャルログイン */}
        <SocialLoginButtons mode="login" />

        {/* セパレーター */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-700" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-slate-900 px-2 text-slate-500">または</span>
          </div>
        </div>

        {/* Email/Password & Magic Link フォーム */}
        <LoginForm />
      </CardContent>

      <CardFooter className="flex flex-col gap-3 pt-2">
        <p className="text-sm text-slate-400 text-center">
          アカウントをお持ちでない方は{" "}
          <Link
            href="/signup"
            className="text-violet-400 hover:text-violet-300 font-medium underline-offset-4 hover:underline"
          >
            無料で登録
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
