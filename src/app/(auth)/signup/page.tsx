import type { Metadata } from "next";
import { SignupForm } from "@/features/auth/components/SignupForm";

export const metadata: Metadata = {
  title: "회원가입",
};

export default function SignupPage() {
  return (
    <div>
      <h1 className="mb-6 text-center text-xl font-bold">회원가입</h1>
      <SignupForm />
    </div>
  );
}
