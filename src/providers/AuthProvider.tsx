"use client";

import * as React from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";

// Role model used by the UI and routing decisions
export type Role = "guest" | "user" | "admin";


/**
 * Public shape exposed to consumers of the Auth context.
 */
type AuthContextValue = {
    user: User | null;
    role: Role;
    loading: boolean;
    refreshSession: () => Promise<{ user: User | null; role: Role }>;
    refreshRole: (emailOverride?: string) => Promise<Role>;
    signOut: () => Promise<void>;
};

// Auth context (null by default so we can enforce provider usage)
const AuthContext = React.createContext<AuthContextValue | null>(null);


// Generic promise-like type used by the timeout wrapper
type Thenable<T> = PromiseLike<T>;

/**
 * Wraps a promise-like call with a timeout to avoid hanging UI.
 */
function withTimeout<T>(thenable: Thenable<T>, ms: number, label: string): Promise<T> {
    return new Promise<T>((resolve, reject) => {
        const id = setTimeout(
            () => reject(new Error(`${label} timed out after ${ms}ms`)),
            ms
        );

        thenable.then(
            (v) => {
                clearTimeout(id);
                resolve(v);
            },
            (e) => {
                clearTimeout(id);
                reject(e);
            }
        );
    });
}


/**
 * We handle administrator control via email:
 * - Ensure it works correctly after logging in, even if the status hasn't been updated.
 * - Case-insensitive control: Text EQ in Postgres can be case-sensitive.
 */
async function resolveRoleByEmail(email: string | null | undefined): Promise<Role> {
    const e = (email ?? "").trim();
    if (!e) return "guest";

    // Normalize email to reduce case-mismatch issues
    const normalized = e.toLowerCase();

    // Lookup admin whitelist entry
    const q = supabase
        .from("admin_users")
        .select("email")
        .eq("email", normalized)
        .maybeSingle();

    const { data, error } = await withTimeout(q, 8000, "resolveRoleByEmail");

    // If admin row exists, treat user as admin; otherwise fallback to regular user
    if (!error && data?.email) return "admin";
    return "user";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    // Current user and role state
    const [user, setUser] = React.useState<User | null>(null);
    const [role, setRole] = React.useState<Role>("guest");
    // Global loading flag for auth/bootstrap transitions
    const [loading, setLoading] = React.useState<boolean>(true);


    /**
     * Refreshes only the role (optionally using an email override).
     * Useful right after sign-in to avoid relying on stale state.
     */
    const refreshRole = React.useCallback(
        async (emailOverride?: string): Promise<Role> => {
            const email = emailOverride ?? user?.email ?? null;
            const nextRole = await resolveRoleByEmail(email);
            setRole(nextRole);
            return nextRole;
        },
        [user?.email]
    );

    /**
     * Refreshes the full session state (user + role).
     * Intended to be used on initial load and manual refresh scenarios.
     */
    const refreshSession = React.useCallback(async () => {
        setLoading(true);

        try {
            const { data, error } = await withTimeout(
                supabase.auth.getUser(),
                8000,
                "supabase.auth.getUser"
            );

            // If auth fails, reset to guest
            if (error) {
                setUser(null);
                setRole("guest");
                return { user: null, role: "guest" as const };
            }

            const nextUser = data.user ?? null;
            setUser(nextUser);

            // Resolve role based on the authenticated user's email
            const nextRole = await resolveRoleByEmail(nextUser?.email ?? null);
            setRole(nextRole);

            return { user: nextUser, role: nextRole };
        } catch {
            // Defensive fallback for timeouts/unexpected errors
            setUser(null);
            setRole("guest");
            return { user: null, role: "guest" as const };
        } finally {
            setLoading(false);
        }
    }, []);

    React.useEffect(() => {
        // Initial bootstrap to hydrate auth state on first mount
        refreshSession();

        // Keep auth state in sync with Supabase auth events
        const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
            setLoading(true);
            try {
                const nextUser = session?.user ?? null;
                setUser(nextUser);

                const nextRole = await resolveRoleByEmail(nextUser?.email ?? null);
                setRole(nextRole);
            } finally {
                setLoading(false);
            }
        });

        // Cleanup subscription on unmount
        return () => {
            sub.subscription.unsubscribe();
        };
    }, [refreshSession]);

    /**
     * Signs out and resets local auth state.
     */
    const signOut = React.useCallback(async () => {
        await supabase.auth.signOut();
        setUser(null);
        setRole("guest");
        setLoading(false);
    }, []);

    // Context value exposed to consumers
    const value: AuthContextValue = {
        user,
        role,
        loading,
        refreshSession,
        refreshRole,
        signOut,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook for consuming the auth context.
 * Throws a clear error if used outside the provider.
 */
export function useAuth() {
    const ctx = React.useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
