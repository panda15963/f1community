import type {
  ForgotPasswordInput,
  LoginInput,
  SignupInput,
} from "../types/auth";

export interface AuthValidationResult<T> {
  valid: boolean;
  errors: Partial<Record<keyof T, string>>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginInput(
  input: LoginInput
): AuthValidationResult<LoginInput> {
  const errors: Partial<Record<keyof LoginInput, string>> = {};

  if (!EMAIL_PATTERN.test(input.email)) {
    errors.email = "올바른 이메일 주소를 입력해 주세요.";
  }
  if (input.password.length < 8) {
    errors.password = "비밀번호는 8자 이상이어야 합니다.";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateSignupInput(
  input: SignupInput
): AuthValidationResult<SignupInput> {
  const errors: Partial<Record<keyof SignupInput, string>> = {};

  if (!EMAIL_PATTERN.test(input.email)) {
    errors.email = "올바른 이메일 주소를 입력해 주세요.";
  }
  if (input.password.length < 8) {
    errors.password = "비밀번호는 8자 이상이어야 합니다.";
  }
  if (input.nickname.trim().length < 2) {
    errors.nickname = "닉네임은 2자 이상 입력해 주세요.";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateForgotPasswordInput(
  input: ForgotPasswordInput
): AuthValidationResult<ForgotPasswordInput> {
  const errors: Partial<Record<keyof ForgotPasswordInput, string>> = {};

  if (!EMAIL_PATTERN.test(input.email)) {
    errors.email = "올바른 이메일 주소를 입력해 주세요.";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
