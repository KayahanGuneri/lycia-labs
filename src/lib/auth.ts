import { supabase } from "@/lib/supabaseClient";

export async function getCurrentUser() {
    const { data, error } = await supabase.auth.getUser();
    if (error) return null;
    return data.user ?? null;
}

export async function isAdminEmail(email: string) {
    const { data, error } = await supabase
        .from("admin_users")
        .select("email")
        .eq("email", email)
        .maybeSingle();

    if (error) return false;
    return Boolean(data?.email);
}
