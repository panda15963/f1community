import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "로그인",
};

export default function LoginPage() {
  return (
    <div>
      <h1 className="mb-6 text-center text-xl font-bold">로그인</h1>
      <LoginForm />
    </div>
  );
}
