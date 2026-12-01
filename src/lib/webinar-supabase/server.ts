import "server-only";

import { createClient } from "@supabase/supabase-js";

export function createWebinarServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_BLOG_SUPABASE_URL;

  const supabaseSecretKey = process.env.WEBINAR_SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error("Webinar Supabase configuration is missing.");
  }

  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}
