"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/supabaseBrowserClient";


/**
 * Shared Supabase client instance for browser usage.
 * Internally uses a singleton factory to avoid creating
 * multiple clients across renders.
 */
export const supabase: SupabaseClient = getSupabaseBrowserClient();
