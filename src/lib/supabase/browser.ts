import { createClient } from '@supabase/supabase-js';


/**
 * Creates a Supabase client instance for browser usage.
 * This client relies on public environment variables and
 * should only be used on the client side.
 */
export function createSupabaseBrowserClient() {
    // Public Supabase project URL
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

    // Public anonymous access key
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // Fail fast if required env variables are missing
    if (!url || !anonKey) {
        throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
    }

    // Initialize and return the Supabase client
    return createClient(url, anonKey);
}
