// src/components/layout/Navbar.tsx
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/providers/AuthProvider";

type NavItem = { label: string; href: string };

function isActive(pathname: string, href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
}

export function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [open, setOpen] = React.useState(false);

    const { user, role, loading, signOut } = useAuth();
    const isAdmin = role === "admin";
    const isSignedIn = Boolean(user);

    React.useEffect(() => setOpen(false), [pathname]);

    const NAV: NavItem[] = [
        { label: "Home", href: "/" },
        { label: "Shop", href: "/shop" },
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
        { label: "Cart", href: "/cart" },
    ];

    async function onSignOut() {
        await signOut();
        router.replace("/account/sign-in");
        router.refresh();
    }

    return (
        <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-bg)]/85 backdrop-blur">
            <Container className="flex h-16 items-center justify-between">
                <Link href="/" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full border border-[var(--color-border)] bg-white">
            <span className="text-xs font-semibold">L</span>
          </span>
                    <div className="leading-tight">
                        <p className="text-sm font-semibold">Lycia Labs</p>
                        <p className="text-xs text-[var(--color-ink-muted)]">Premium cosmetics</p>
                    </div>
                </Link>

                {/* Desktop nav */}
                <nav className="hidden items-center gap-1 md:flex">
                    {NAV.map((item) => {
                        const active = isActive(pathname, item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={[
                                    "rounded-[var(--radius-md)] px-3 py-2 text-sm transition",
                                    active ? "bg-white border border-[var(--color-border)]" : "hover:bg-black/5",
                                ].join(" ")}
                            >
                                {item.label}
                            </Link>
                        );
                    })}

                    {/* Auth block: loading olsa bile kullanıcı linkleri görsün */}
                    {!isSignedIn ? (
                        <Link
                            href="/account/sign-in"
                            className={[
                                "rounded-[var(--radius-md)] px-3 py-2 text-sm transition",
                                isActive(pathname, "/account") ? "bg-white border border-[var(--color-border)]" : "hover:bg-black/5",
                            ].join(" ")}
                        >
                            {loading ? "Account" : "Sign in"}
                        </Link>
                    ) : (
                        <>
                            <Link
                                href="/account"
                                className={[
                                    "rounded-[var(--radius-md)] px-3 py-2 text-sm transition",
                                    isActive(pathname, "/account") ? "bg-white border border-[var(--color-border)]" : "hover:bg-black/5",
                                ].join(" ")}
                            >
                                Account
                            </Link>

                            {isAdmin ? (
                                <Link
                                    href="/admin"
                                    className={[
                                        "rounded-[var(--radius-md)] px-3 py-2 text-sm transition",
                                        isActive(pathname, "/admin") ? "bg-white border border-[var(--color-border)]" : "hover:bg-black/5",
                                    ].join(" ")}
                                >
                                    Admin
                                </Link>
                            ) : null}

                            <button
                                type="button"
                                onClick={onSignOut}
                                className="rounded-[var(--radius-md)] px-3 py-2 text-sm hover:bg-black/5"
                            >
                                Sign out
                            </button>
                        </>
                    )}
                </nav>

                {/* Mobile toggle */}
                <div className="md:hidden">
                    <button
                        type="button"
                        className="inline-flex h-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 text-sm"
                        onClick={() => setOpen((v) => !v)}
                        aria-expanded={open}
                        aria-label="Toggle navigation"
                    >
                        Menu
                    </button>
                </div>
            </Container>

            {/* Mobile drawer */}
            {open ? (
                <div className="border-t border-[var(--color-border)] bg-[var(--color-bg)] md:hidden">
                    <Container className="py-4">
                        <div className="grid gap-2">
                            {NAV.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={[
                                        "rounded-[var(--radius-md)] px-4 py-3 text-sm",
                                        isActive(pathname, item.href) ? "bg-white border border-[var(--color-border)]" : "hover:bg-black/5",
                                    ].join(" ")}
                                >
                                    {item.label}
                                </Link>
                            ))}

                            {!isSignedIn ? (
                                <Link href="/account/sign-in" className="rounded-[var(--radius-md)] px-4 py-3 text-sm hover:bg-black/5">
                                    {loading ? "Account" : "Sign in"}
                                </Link>
                            ) : (
                                <>
                                    <Link href="/account" className="rounded-[var(--radius-md)] px-4 py-3 text-sm hover:bg-black/5">
                                        Account
                                    </Link>

                                    {isAdmin ? (
                                        <Link href="/admin" className="rounded-[var(--radius-md)] px-4 py-3 text-sm hover:bg-black/5">
                                            Admin
                                        </Link>
                                    ) : null}

                                    <button
                                        type="button"
                                        onClick={onSignOut}
                                        className="rounded-[var(--radius-md)] px-4 py-3 text-left text-sm hover:bg-black/5"
                                    >
                                        Sign out
                                    </button>
                                </>
                            )}

                            <div className="pt-2">
                                <Button variant="secondary" href="/shop" className="w-full">
                                    Explore shop
                                </Button>
                            </div>
                        </div>
                    </Container>
                </div>
            ) : null}
        </header>
    );
}
