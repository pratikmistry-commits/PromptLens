import { createClient } from "@supabase/supabase-js";

export function createSupabaseServerAnonClient(accessToken?: string) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      accessToken: accessToken ? async () => accessToken : undefined,
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    }
  );
}
