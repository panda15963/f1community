"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/lib/constants/routes";
import { validateForgotPasswordInput } from "../schemas/authSchema";
import { requestPasswordReset } from "../services/authService";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateForgotPasswordInput({ email });
    if (!validation.valid) {
      setMessage(Object.values(validation.errors)[0] ?? null);
      return;
    }

    const result = await requestPasswordReset({ email });
    setMessage(result.error ?? "비밀번호 재설정 안내 메일을 발송했습니다.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="forgot-email" className="block text-sm font-medium">
          가입한 이메일
        </label>
        <input
          id="forgot-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      {message ? <p className="text-sm text-red-600">{message}</p> : null}

      <Button type="submit" className="w-full">
        재설정 링크 보내기
      </Button>

      <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
        <Link href={ROUTES.login} className="hover:underline">
          로그인으로 돌아가기
        </Link>
      </p>
    </form>
  );
}
