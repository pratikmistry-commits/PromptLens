"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase-client";

export function useAuth() {
  const supabase = useMemo(() => createClient(), []);
  const isConfigured = Boolean(supabase);

  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const loadSession = async () => {
      const {
        data: { session: currentSession }
      } = await supabase.auth.getSession();

      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      setLoading(false);
    };

    void loadSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, updatedSession) => {
      setSession(updatedSession);
      setUser(updatedSession?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const signUpWithEmailPassword = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        throw new Error("Supabase environment variables are not configured.");
      }

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/`
        }
      });

      if (error) {
        throw error;
      }
    },
    [supabase]
  );

  const signInWithEmailPassword = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        throw new Error("Supabase environment variables are not configured.");
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        throw error;
      }
    },
    [supabase]
  );

  const signOut = useCallback(async () => {
    if (!supabase) {
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) {
      throw error;
    }
  }, [supabase]);

  return {
    isConfigured,
    user,
    session,
    loading,
    signUpWithEmailPassword,
    signInWithEmailPassword,
    signOut
  };
}
