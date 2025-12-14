"use client";

import React from "react";
import { useRouter } from "next/navigation";

import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { supabase } from "@/lib/supabaseClient";
import { isAdminEmail } from "@/lib/auth";

type Mode = "signin" | "signup";

export default function AuthPage() {
    // Router for client-side redirects
    const router = useRouter();

    // Current auth mode (sign in or sign up)
    const [mode, setMode] = React.useState<Mode>("signin");
    // Form state
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    // UI loading state
    const [loading, setLoading] = React.useState(false);

    /**
     * Handles post-login routing.
     * Admin users are redirected to the admin dashboard,
     * regular users go to the main site.
     */
    async function handleAfterLogin(email: string) {
        const admin = await isAdminEmail(email);
        if (admin) router.replace("/admin");
        else router.replace("/");
    }

    async function onSubmit(e: React.FormEvent) {
        // Prevent default form submission
        e.preventDefault();
        setLoading(true);

        try {
            if (mode === "signin") {
                // Sign in flow
                const { error } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password,
                });
                if (error) throw error;

                // Redirect based on resolved role
                await handleAfterLogin(email.trim());
            } else {
                // Sign up flow
                const { error } = await supabase.auth.signUp({
                    email: email.trim(),
                    password,
                });
                if (error) throw error;

                // Inform user and switch back to sign-in mode
                alert("Account created. You can sign in now.");
                setMode("signin");
            }
        } catch (err: any) {
            // Basic error handling fallback
            alert(err?.message ?? "Auth failed");
        } finally {
            // Always reset loading state
            setLoading(false);
        }
    }

    return (
        // Page wrapper with vertical spacing
        <div className="py-10">
            <Container>
                <div className="flex items-end justify-between gap-4">
                    <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-ink-500">
                            Account
                        </p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">
                            {mode === "signin" ? "Sign in" : "Sign up"}
                        </h1>
                        <p className="mt-2 text-sm text-ink-600">
                            {mode === "signin"
                                ? "Email + password ile giriş."
                                : "Yeni kullanıcı oluştur."}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant={mode === "signin" ? "secondary" : "ghost"}
                            onClick={() => setMode("signin")}
                        >
                            Sign in
                        </Button>
                        <Button
                            variant={mode === "signup" ? "secondary" : "ghost"}
                            onClick={() => setMode("signup")}
                        >
                            Sign up
                        </Button>
                    </div>
                </div>

                <Card className="mt-6 p-6 max-w-md">
                    <form onSubmit={onSubmit} className="space-y-3">
                        <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                        <Input
                            label="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        <Button disabled={loading || !email.trim() || !password} type="submit">
                            {loading
                                ? "Please wait..."
                                : mode === "signin"
                                    ? "Sign in"
                                    : "Create account"}
                        </Button>
                    </form>
                </Card>
            </Container>
        </div>
    );
}
