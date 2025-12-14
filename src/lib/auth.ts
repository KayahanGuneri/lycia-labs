import { supabase } from "@/lib/supabaseClient";


/**
 * Returns the currently authenticated user from Supabase.
 * Resolves to null when the user is not signed in or an error occurs.
 */
export async function getCurrentUser() {
    const { data, error } = await supabase.auth.getUser();
    // Treat any auth error as "not authenticated"
    if (error) return null;
    return data.user ?? null;
}

/**
 * Checks whether the given email exists in the admin_users table.
 * Used for lightweight role resolution on the client side.
 */
export async function isAdminEmail(email: string) {
    const { data, error } = await supabase
        .from("admin_users")
        .select("email")
        .eq("email", email)
        .maybeSingle();

    // On query errors, default to non-admin
    if (error) return false;
    return Boolean(data?.email);
}
