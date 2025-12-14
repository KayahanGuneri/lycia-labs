"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { supabase } from "@/lib/supabaseClient";

export default function AdminLoginPage() {
    // Next.js router for client-side navigation
    const router = useRouter();

    // Form state (admin email is prefilled for convenience)
    const [email, setEmail] = useState("admin@lycia.com");
    const [password, setPassword] = useState("");

    // UI loading state
    const [loading, setLoading] = useState(false);

    async function onSubmit(e: React.FormEvent) {
        // Prevent default form submission
        e.preventDefault();
        setLoading(true);

        try {
            // Attempt to sign in with email and password
            const { error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
            });

            if (error) throw error;

            // Redirect to admin dashboard on successful login
            router.replace("/admin");
        } catch (err: any) {
            // Basic error handling fallback
            alert(err?.message ?? "Login failed");
        } finally {
            // Always reset loading state
            setLoading(false);
        }
    }

    return (
        // Page wrapper with vertical spacing
        <div className="py-10">
            <Container>
                <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-ink-500">Admin</p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">Sign in</h1>
                    <p className="mt-2 text-sm text-ink-600">Email + password ile giriş.</p>
                </div>

                <Card className="mt-6 max-w-md p-6">
                    <form onSubmit={onSubmit} className="space-y-3">
                        <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                        <Input
                            label="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        <Button disabled={loading || !email.trim() || !password} type="submit">
                            {loading ? "Signing in..." : "Sign in"}
                        </Button>
                    </form>
                </Card>
            </Container>
        </div>
    );
}
