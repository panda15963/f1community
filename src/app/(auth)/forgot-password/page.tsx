import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "비밀번호 찾기",
};

export default function ForgotPasswordPage() {
  return (
    <div>
      <h1 className="mb-2 text-center text-xl font-bold">비밀번호 찾기</h1>
      <p className="mb-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
        가입하신 이메일로 비밀번호 재설정 링크를 보내드립니다.
      </p>
      <ForgotPasswordForm />
    </div>
  );
}
