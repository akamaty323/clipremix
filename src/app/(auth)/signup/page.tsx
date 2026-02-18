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
import { SignupForm } from "@/components/auth/signup-form";
import { SocialLoginButtons } from "@/components/auth/social-login-buttons";

export const metadata: Metadata = {
  title: "新規登録 - ClipRemix",
  description: "ClipRemix アカウントを作成して動画クリップ自動生成を始めよう",
};

export default function SignupPage() {
  return (
    <Card className="bg-slate-900 border-slate-800 shadow-2xl">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-2xl font-bold text-white text-center">
          無料で始める
        </CardTitle>
        <CardDescription className="text-slate-400 text-center">
          アカウントを作成してAI動画クリップ生成を体験しましょう
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* 特典バナー */}
        <div className="rounded-lg bg-violet-600/10 border border-violet-600/20 px-4 py-3">
          <p className="text-sm text-violet-300 text-center">
            無料プランで毎月3本のクリップを生成できます
          </p>
        </div>

        {/* ソーシャルログイン */}
        <SocialLoginButtons mode="signup" />

        {/* セパレーター */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-700" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-slate-900 px-2 text-slate-500">または</span>
          </div>
        </div>

        {/* サインアップフォーム */}
        <SignupForm />
      </CardContent>

      <CardFooter className="flex flex-col gap-3 pt-2">
        <p className="text-sm text-slate-400 text-center">
          すでにアカウントをお持ちの方は{" "}
          <Link
            href="/login"
            className="text-violet-400 hover:text-violet-300 font-medium underline-offset-4 hover:underline"
          >
            ログイン
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
