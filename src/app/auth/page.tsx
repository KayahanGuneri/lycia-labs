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
    const router = useRouter();

    const [mode, setMode] = React.useState<Mode>("signin");
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [loading, setLoading] = React.useState(false);

    async function handleAfterLogin(email: string) {
        const admin = await isAdminEmail(email);
        if (admin) router.replace("/admin");
        else router.replace("/"); // istersen /account yaparız
    }

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        try {
            if (mode === "signin") {
                const { error } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password,
                });
                if (error) throw error;

                await handleAfterLogin(email.trim());
            } else {
                const { error } = await supabase.auth.signUp({
                    email: email.trim(),
                    password,
                });
                if (error) throw error;

                alert("Account created. You can sign in now.");
                setMode("signin");
            }
        } catch (err: any) {
            alert(err?.message ?? "Auth failed");
        } finally {
            setLoading(false);
        }
    }

    return (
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
