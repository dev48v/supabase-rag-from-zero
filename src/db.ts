// ===========================================================================
// STEP 2 — Supabase client
// ---------------------------------------------------------------------------
// Supabase = hosted Postgres + an auto-generated API. We use the SERVICE key
// (server-side only) so we can read/write the documents table and call our
// match_documents RPC. Never expose the service key to the browser.
// ===========================================================================

import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
  { auth: { persistSession: false } },
);
