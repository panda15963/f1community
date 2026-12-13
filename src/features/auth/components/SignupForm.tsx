"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/lib/constants/routes";
import { validateSignupInput } from "../schemas/authSchema";
import { signUpWithEmail } from "../services/authService";

export function SignupForm() {
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateSignupInput({ email, nickname, password });
    if (!validation.valid) {
      setMessage(Object.values(validation.errors)[0] ?? null);
      return;
    }

    const result = await signUpWithEmail({ email, nickname, password });
    setMessage(result.error ?? "회원가입이 완료되었습니다.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="signup-email" className="block text-sm font-medium">
          이메일
        </label>
        <input
          id="signup-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <div>
        <label htmlFor="signup-nickname" className="block text-sm font-medium">
          닉네임
        </label>
        <input
          id="signup-nickname"
          type="text"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="닉네임 입력"
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <div>
        <label htmlFor="signup-password" className="block text-sm font-medium">
          비밀번호
        </label>
        <input
          id="signup-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="8자 이상 입력"
          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      {message ? <p className="text-sm text-red-600">{message}</p> : null}

      <Button type="submit" className="w-full">
        회원가입
      </Button>

      <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
        이미 계정이 있으신가요?{" "}
        <Link href={ROUTES.login} className="font-medium hover:underline">
          로그인
        </Link>
      </p>
    </form>
  );
}
