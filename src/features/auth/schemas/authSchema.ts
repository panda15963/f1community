import type {
  ForgotPasswordInput,
  LoginInput,
  ResetPasswordInput,
  SignupInput,
} from "../types/auth";

export interface AuthValidationResult<T> {
  valid: boolean;
  errors: Partial<Record<keyof T, string>>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NICKNAME_PATTERN = /^[a-zA-Z0-9가-힣._-]{2,20}$/;

export type PasswordStrength = "weak" | "medium" | "strong";

export function evaluatePasswordStrength(password: string): {
  score: number;
  level: PasswordStrength;
  hasMinLength: boolean;
  hasLetter: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
} {
  const hasMinLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  let score = 0;
  if (hasMinLength) score += 1;
  if (hasLetter) score += 1;
  if (hasNumber) score += 1;
  if (hasSymbol || password.length >= 12) score += 1;

  const level: PasswordStrength =
    score >= 4 ? "strong" : score >= 2 ? "medium" : "weak";

  return { score, level, hasMinLength, hasLetter, hasNumber, hasSymbol };
}

export function validateLoginInput(
  input: LoginInput
): AuthValidationResult<LoginInput> {
  const errors: Partial<Record<keyof LoginInput, string>> = {};

  if (!EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = "invalidEmail";
  }
  if (input.password.length < 8) {
    errors.password = "invalidPassword";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateSignupInput(
  input: SignupInput
): AuthValidationResult<SignupInput> {
  const errors: Partial<Record<keyof SignupInput, string>> = {};

  if (!EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = "invalidEmail";
  }
  if (!NICKNAME_PATTERN.test(input.nickname.trim())) {
    errors.nickname = "invalidNickname";
  }
  if (input.password.length < 8) {
    errors.password = "invalidPassword";
  }
  if (
    input.confirmPassword !== undefined &&
    input.password !== input.confirmPassword
  ) {
    errors.confirmPassword = "passwordMismatch";
  }
  if (input.acceptTerms === false) {
    errors.acceptTerms = "termsRequired";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateForgotPasswordInput(
  input: ForgotPasswordInput
): AuthValidationResult<ForgotPasswordInput> {
  const errors: Partial<Record<keyof ForgotPasswordInput, string>> = {};

  if (!EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = "invalidEmail";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateResetPasswordInput(
  input: ResetPasswordInput
): AuthValidationResult<ResetPasswordInput> {
  const errors: Partial<Record<keyof ResetPasswordInput, string>> = {};

  if (input.password.length < 8) {
    errors.password = "invalidPassword";
  }
  if (input.password !== input.confirmPassword) {
    errors.confirmPassword = "passwordMismatch";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
