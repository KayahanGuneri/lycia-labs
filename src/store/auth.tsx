"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";


/**
 * Public shape exposed by the auth context.
 * Keeps the surface minimal: user, session, loading, and sign-out.
 */
type AuthContextValue = {
    user: User | null;
    session: Session | null;
    loading: boolean;
    signOut: () => Promise<void>;
};

// Auth context instance (null by default to enforce provider usage)
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {

    // Current auth session (null when signed out)
    const [session, setSession] = useState<Session | null>(null);

    // Global loading flag for initial bootstrap and auth transitions
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        /**
         * Initializes auth state from Supabase on first mount.
         */
        async function init() {
            const { data } = await supabase.auth.getSession();
            if (!mounted) return;
            setSession(data.session ?? null);
            setLoading(false);
        }

        init();

        // Keep local state in sync with Supabase auth events
        const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
            setSession(newSession ?? null);
            setLoading(false);
        });

        // Cleanup subscription on unmount
        return () => {
            mounted = false;
            sub.subscription.unsubscribe();
        };
    }, []);

    // Memoize context value to avoid unnecessary re-renders
    const value = useMemo<AuthContextValue>(() => {
        return {
            user: session?.user ?? null,
            session,
            loading,
            signOut: async () => {
                await supabase.auth.signOut();
            },
        };
    }, [session]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook for consuming the auth context.
 * Throws a clear error if used outside of AuthProvider.
 */
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
