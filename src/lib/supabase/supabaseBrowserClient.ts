"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";


// Cached browser client instance (singleton-style)
let browserClient: SupabaseClient | null = null;


/**
 * Returns a singleton Supabase client for browser usage.
 * Ensures the client is created only once per session.
 */
export function getSupabaseBrowserClient(): SupabaseClient {
    // Reuse existing client if already initialized
    if (browserClient) return browserClient;

    // Read public Supabase environment variables
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // Fail fast if required environment variables are missing
    if (!url || !anon) {
        throw new Error(
            "Supabase env is missing. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local, then restart the dev server."
        );
    }

    // Create a browser-scoped Supabase client with session support enabled
    browserClient = createClient(url, anon, {
        auth: {
            // Persist session across page reloads
            persistSession: true,

            // Automatically refresh access tokens when they expire
            autoRefreshToken: true,

            // Detect OAuth/session data in the URL after redirects
            detectSessionInUrl: true,
        },
    });

    return browserClient;
}
