"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/providers/AuthProvider";

export default function SignInPage() {
    // Next.js router for client-side navigation
    const router = useRouter();

    // Auth helper to resolve user role after login
    const { refreshRole } = useAuth();

    // Form state
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");

    // UI state
    const [loading, setLoading] = React.useState(false);
    const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

    // Basic form validation and loading guard
    const canSubmit = email.trim().length > 0 && password.length > 0 && !loading;

    async function onSubmit(e: React.FormEvent) {

        // Prevent default form submit behavior
        e.preventDefault();
        if (!canSubmit) return;

        setLoading(true);
        setErrorMsg(null);

        try {
            const normalizedEmail = email.trim().toLowerCase();

            // Authenticate user with email and password
            const { error } = await supabase.auth.signInWithPassword({
                email: normalizedEmail,
                password,
            });
            if (error) throw error;

            // Resolve role explicitly using email to avoid state race conditions
            const role = await refreshRole(normalizedEmail);

            // Redirect user based on role
            router.replace(role === "admin" ? "/admin" : "/shop");
            router.refresh();
        } catch (err: unknown) {
            // Fallback error handling for unexpected cases
            const message = err instanceof Error ? err.message : "Sign in failed";
            setErrorMsg(message);
        } finally {
            // Always reset loading state
            setLoading(false);
        }
    }

    return (
        // Page wrapper with vertical spacing
        <div className="py-10">
            <Container>
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-ink-500">Account</p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">
                            Sign in
                        </h1>
                        <p className="mt-2 text-sm text-ink-600">Sign in with your email and password.</p>
                    </div>

                    <div className="flex gap-2">
                        <Button variant="secondary" href="/account/sign-in">
                            Sign in
                        </Button>
                        <Button href="/account/sign-up">Sign up</Button>
                    </div>
                </div>

                <Card className="mt-6 max-w-md p-6">
                    <form onSubmit={onSubmit} className="space-y-3">
                        <Input
                            label="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                        />

                        <Input
                            label="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                        />

                        {errorMsg ? <p className="text-sm text-red-600">{errorMsg}</p> : null}

                        <Button type="submit" disabled={!canSubmit}>
                            {loading ? "Signing in…" : "Sign in"}
                        </Button>
                    </form>
                </Card>
            </Container>
        </div>
    );
}
