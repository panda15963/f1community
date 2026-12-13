import type { ActionResult } from "@/types/common";
import type {
  AuthUser,
  ForgotPasswordInput,
  LoginInput,
  SignupInput,
} from "../types/auth";

export async function signInWithEmail(
  _input: LoginInput
): Promise<ActionResult<AuthUser>> {
  void _input;
  // TODO: Connect Supabase auth.signInWithPassword
  return { error: "로그인 기능이 아직 연결되지 않았습니다." };
}

export async function signUpWithEmail(
  _input: SignupInput
): Promise<ActionResult<AuthUser>> {
  void _input;
  // TODO: Connect Supabase auth.signUp
  return { error: "회원가입 기능이 아직 연결되지 않았습니다." };
}

export async function requestPasswordReset(
  _input: ForgotPasswordInput
): Promise<ActionResult> {
  void _input;
  // TODO: Connect Supabase auth.resetPasswordForEmail
  return { error: "비밀번호 재설정 기능이 아직 연결되지 않았습니다." };
}

export async function signOut(): Promise<ActionResult> {
  // TODO: Connect Supabase auth.signOut
  return {};
}
