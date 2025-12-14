"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { supabase } from "@/lib/supabaseClient";

export default function SignUpPage() {
    // Next.js router for client-side redirects
    const router = useRouter();

    // Form state
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // UI loading state
    const [loading, setLoading] = useState(false);

    async function onSubmit(e: React.FormEvent) {
        // Prevent default form submission
        e.preventDefault();
        if (!email.trim() || !password) return;

        setLoading(true);

        try {
            // Create a new user account via Supabase
            const { data, error } = await supabase.auth.signUp({
                email: email.trim(),
                password,
            });
            if (error) throw error;

            // If email confirmation is enabled, session will be null
            if (!data.session) {
                alert(
                    "Account created. Please check your email to confirm your account."
                );
                router.replace("/account/sign-in");
                return;
            }

            // If confirmation is disabled, user is signed in immediately
            router.replace("/shop");
        } catch (err: any) {
            // Basic error handling fallback
            alert(err?.message ?? "Sign up failed");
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
                            Sign up
                        </h1>
                        <p className="mt-2 text-sm text-ink-600">
                            Create a new account using your email.
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Button variant="secondary" href="/account/sign-in">
                            Sign in
                        </Button>
                        <Button href="/account/sign-up">
                            Sign up
                        </Button>
                    </div>
                </div>

                <Card className="mt-6 max-w-md p-6">
                    <form onSubmit={onSubmit} className="space-y-3">
                        <Input
                            label="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <Input
                            label="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        <Button
                            type="submit"
                            disabled={loading || !email.trim() || !password}
                        >
                            {loading ? "Creating account…" : "Create account"}
                        </Button>
                    </form>
                </Card>
            </Container>
        </div>
    );
}
