// src/providers/AuthProvider.tsx
"use client";

import * as React from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";

export type Role = "guest" | "user" | "admin";

type AuthContextValue = {
    user: User | null;
    role: Role;
    loading: boolean;
    refreshSession: () => Promise<{ user: User | null; role: Role }>;
    refreshRole: (emailOverride?: string) => Promise<Role>;
    signOut: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

type Thenable<T> = PromiseLike<T>;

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
 * Admin kontrolünü email üzerinden yapıyoruz:
 * - State güncellenmemiş olsa bile sign-in sonrası doğru çalışsın.
 * - Case-insensitive check: Postgres'te text eq case-sensitive olabilir.
 */
async function resolveRoleByEmail(email: string | null | undefined): Promise<Role> {
    const e = (email ?? "").trim();
    if (!e) return "guest";

    // NOTE: RLS policy "read own row" case-insensitive hale getirildiyse
    // eq ile de çalışır; ama email case farklılığı riskini azaltmak için
    // client tarafında da normalize ediyoruz.
    const normalized = e.toLowerCase();

    const q = supabase
        .from("admin_users")
        .select("email")
        .eq("email", normalized)
        .maybeSingle();

    const { data, error } = await withTimeout(q, 8000, "resolveRoleByEmail");

    if (!error && data?.email) return "admin";
    return "user";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = React.useState<User | null>(null);
    const [role, setRole] = React.useState<Role>("guest");
    const [loading, setLoading] = React.useState<boolean>(true);

    const refreshRole = React.useCallback(
        async (emailOverride?: string): Promise<Role> => {
            const email = emailOverride ?? user?.email ?? null;
            const nextRole = await resolveRoleByEmail(email);
            setRole(nextRole);
            return nextRole;
        },
        [user?.email]
    );

    const refreshSession = React.useCallback(async () => {
        setLoading(true);

        try {
            const { data, error } = await withTimeout(
                supabase.auth.getUser(),
                8000,
                "supabase.auth.getUser"
            );

            if (error) {
                setUser(null);
                setRole("guest");
                return { user: null, role: "guest" as const };
            }

            const nextUser = data.user ?? null;
            setUser(nextUser);

            const nextRole = await resolveRoleByEmail(nextUser?.email ?? null);
            setRole(nextRole);

            return { user: nextUser, role: nextRole };
        } catch {
            setUser(null);
            setRole("guest");
            return { user: null, role: "guest" as const };
        } finally {
            setLoading(false);
        }
    }, []);

    React.useEffect(() => {
        // Initial bootstrap
        refreshSession();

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

        return () => {
            sub.subscription.unsubscribe();
        };
    }, [refreshSession]);

    const signOut = React.useCallback(async () => {
        await supabase.auth.signOut();
        setUser(null);
        setRole("guest");
        setLoading(false);
    }, []);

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

export function useAuth() {
    const ctx = React.useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
