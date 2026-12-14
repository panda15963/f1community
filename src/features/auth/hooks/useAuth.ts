"use client";

import { useEffect, useState } from "react";
import { hasSupabaseEnv } from "@/config/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  mapSupabaseUser,
  signOut as signOutService,
} from "../services/authService";
import type { AuthUser } from "../types/auth";

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(() => hasSupabaseEnv());

  useEffect(() => {
    if (!hasSupabaseEnv()) return;

    let active = true;
    const supabase = createSupabaseBrowserClient();

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        setUser(data.user ? mapSupabaseUser(data.user) : null);
        setIsLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setIsLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ? mapSupabaseUser(session.user) : null);
      setIsLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    const result = await signOutService();
    if (!result.error) {
      setUser(null);
    }
    return result;
  };

  return {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    setUser,
    signOut,
  };
}
