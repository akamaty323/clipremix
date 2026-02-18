"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";

const loginSchema = z.object({
  email: z.string().email("有効なメールアドレスを入力してください"),
  password: z.string().min(6, "パスワードは6文字以上で入力してください"),
});

const magicLinkSchema = z.object({
  email: z.string().email("有効なメールアドレスを入力してください"),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type MagicLinkFormValues = z.infer<typeof magicLinkSchema>;

type LoginMode = "password" | "magic-link";

export function LoginForm() {
  const { signIn, signInWithMagicLink } = useAuth();
  const [mode, setMode] = useState<LoginMode>("password");
  const [error, setError] = useState<string | null>(null);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  const passwordForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const magicLinkForm = useForm<MagicLinkFormValues>({
    resolver: zodResolver(magicLinkSchema),
    defaultValues: { email: "" },
  });

  const onPasswordSubmit = async (values: LoginFormValues) => {
    setError(null);
    const { error } = await signIn(values.email, values.password);
    if (error) {
      setError(
        error.includes("Invalid login credentials")
          ? "メールアドレスまたはパスワードが正しくありません"
          : error
      );
    }
  };

  const onMagicLinkSubmit = async (values: MagicLinkFormValues) => {
    setError(null);
    const { error } = await signInWithMagicLink(values.email);
    if (error) {
      setError(error);
    } else {
      setMagicLinkSent(true);
    }
  };

  if (magicLinkSent) {
    return (
      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-violet-600/20 rounded-full flex items-center justify-center mx-auto">
          <svg
            className="w-8 h-8 text-violet-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">メールを送信しました</h3>
          <p className="text-slate-400 text-sm mt-1">
            ログインリンクをメールで送信しました。メールを確認してリンクをクリックしてください。
          </p>
        </div>
        <Button
          variant="ghost"
          className="text-slate-400 hover:text-white"
          onClick={() => {
            setMagicLinkSent(false);
            magicLinkForm.reset();
          }}
        >
          別のメールアドレスで試す
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* モード切替タブ */}
      <div className="flex rounded-lg bg-slate-800 p-1">
        <button
          type="button"
          className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
            mode === "password"
              ? "bg-slate-700 text-white"
              : "text-slate-400 hover:text-slate-200"
          }`}
          onClick={() => {
            setMode("password");
            setError(null);
          }}
        >
          パスワード
        </button>
        <button
          type="button"
          className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
            mode === "magic-link"
              ? "bg-slate-700 text-white"
              : "text-slate-400 hover:text-slate-200"
          }`}
          onClick={() => {
            setMode("magic-link");
            setError(null);
          }}
        >
          マジックリンク
        </button>
      </div>

      {error && (
        <div className="rounded-md bg-red-500/10 border border-red-500/20 px-4 py-3">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {mode === "password" ? (
        <Form {...passwordForm}>
          <form
            onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
            className="space-y-4"
          >
            <FormField
              control={passwordForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">メールアドレス</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-violet-500"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <FormField
              control={passwordForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel className="text-slate-300">パスワード</FormLabel>
                    <a
                      href="/auth/reset-password"
                      className="text-xs text-violet-400 hover:text-violet-300"
                    >
                      パスワードを忘れた？
                    </a>
                  </div>
                  <FormControl>
                    <Input
                      {...field}
                      type="password"
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-violet-500"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full bg-violet-600 hover:bg-violet-700 text-white"
              disabled={passwordForm.formState.isSubmitting}
            >
              {passwordForm.formState.isSubmitting ? "ログイン中..." : "ログイン"}
            </Button>
          </form>
        </Form>
      ) : (
        <Form {...magicLinkForm}>
          <form
            onSubmit={magicLinkForm.handleSubmit(onMagicLinkSubmit)}
            className="space-y-4"
          >
            <p className="text-sm text-slate-400">
              メールアドレスを入力すると、ログイン用リンクを送信します。パスワード不要でログインできます。
            </p>

            <FormField
              control={magicLinkForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">メールアドレス</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-violet-500"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full bg-violet-600 hover:bg-violet-700 text-white"
              disabled={magicLinkForm.formState.isSubmitting}
            >
              {magicLinkForm.formState.isSubmitting
                ? "送信中..."
                : "ログインリンクを送信"}
            </Button>
          </form>
        </Form>
      )}
    </div>
  );
}
