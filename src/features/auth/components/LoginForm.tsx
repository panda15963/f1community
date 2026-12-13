"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/lib/constants/routes";
import { validateLoginInput } from "../schemas/authSchema";
import { signInWithEmail } from "../services/authService";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateLoginInput({ email, password });
    if (!validation.valid) {
      setMessage(Object.values(validation.errors)[0] ?? null);
      return;
    }

    const result = await signInWithEmail({ email, password });
    setMessage(result.error ?? "로그인되었습니다.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="login-email" className="block text-sm font-medium">
          이메일
        </label>
        <input
          id="login-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="block text-sm font-medium">
          비밀번호
        </label>
        <input
          id="login-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="8자 이상 입력"
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      {message ? <p className="text-sm text-red-600">{message}</p> : null}

      <Button type="submit" className="w-full">
        로그인
      </Button>

      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <Link href={ROUTES.forgotPassword} className="hover:underline">
          비밀번호 찾기
        </Link>
        <Link href={ROUTES.signup} className="hover:underline">
          회원가입
        </Link>
      </div>
    </form>
  );
}
