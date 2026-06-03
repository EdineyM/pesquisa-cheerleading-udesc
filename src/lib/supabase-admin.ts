import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let client: SupabaseClient | null = null;

/**
 * Server-only client using the service_role key. It bypasses RLS, so it must
 * never be imported into a Client Component. Used by the dashboard to read the
 * PII-bearing survey tables, which are locked to all other roles.
 */
export function getAdminClient(): SupabaseClient {
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase admin env ausente: NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY",
    );
  }
  if (!client) {
    client = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
