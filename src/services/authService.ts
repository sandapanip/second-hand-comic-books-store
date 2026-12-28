import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabaseClient";
import type { LoginCredentials } from "../types";

export const authService = {
  async login(
    credentials: LoginCredentials,
  ): Promise<{ user: User | null; error: string | null }> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email.trim(),
      password: credentials.password,
    });

    return {
      user: data.user,
      error: error?.message ?? null,
    };
  },

  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  },
};
