"use client";

import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/providers/AuthProvider";

export default function AccountPage() {
    // Read current auth state from context
    const { user, role, loading } = useAuth();

    return (
        // Page wrapper with vertical spacing
        <div className="py-10">
            <Container>
                <p className="text-xs uppercase tracking-[0.22em] text-ink-500">Account</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">
                    Your account
                </h1>

                <Card className="mt-6 max-w-xl p-6">
                    {loading ? (
                        <p className="text-sm text-ink-600">Loading…</p>
                    ) : !user ? (
                        <>
                            <p className="text-sm font-medium text-ink-900">
                                You are not signed in.
                            </p>
                            <p className="mt-2 text-sm text-ink-600">
                                Please sign in to view your account details.
                            </p>

                            <div className="mt-4">
                                <Button href="/account/sign-in">
                                    Go to sign in
                                </Button>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex items-center gap-2">
                                <p className="text-sm font-medium text-ink-900">
                                    Signed in
                                </p>
                                {role === "admin" && (
                                    <span className="rounded-full border px-2 py-0.5 text-xs uppercase tracking-wide">
                                        Admin
                                    </span>
                                )}
                            </div>

                            <p className="mt-2 text-sm text-ink-600">
                                Email: <span className="text-ink-900">{user.email}</span>
                            </p>

                            <p className="mt-2 text-xs text-ink-500">
                                Supabase UID: <code>{user.id}</code>
                            </p>

                            <div className="mt-4 flex gap-4">
                                <Link href="/shop" className="text-sm underline">
                                    Continue shopping
                                </Link>

                                {role === "admin" && (
                                    <Link href="/admin" className="text-sm underline">
                                        Go to admin dashboard
                                    </Link>
                                )}
                            </div>
                        </>
                    )}
                </Card>
            </Container>
        </div>
    );
}
