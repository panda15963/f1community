"use client";

import { useState } from "react";
import type { AuthUser } from "../types/auth";

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading] = useState(false);

  return {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    setUser,
  };
}
