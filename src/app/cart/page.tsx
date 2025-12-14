"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/store/cartStore";

export default function CartPage() {

    // Avoid hydration mismatch when reading persisted client state
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    // Select cart state and actions from the store
    const items = useCartStore((s) => s.items);
    const removeItem = useCartStore((s) => s.removeItem);
    const updateQty = useCartStore((s) => s.updateQty);
    const clearCart = useCartStore((s) => s.clearCart);
    const totalPrice = useCartStore((s) => s.totalPrice);

    // Convenience flag for UI states
    const hasItems = items.length > 0;

    // Derive total from store helper (memoized to avoid recalculating on every render)
    const computedTotal = useMemo(() => {
        return totalPrice();
    }, [items, totalPrice]);

    // Render a lightweight placeholder until the component is mounted on the client
    if (!mounted) {
        return (
            <div className="py-10">
                <Container>
                    <Card className="p-6">
                        <p className="text-sm text-ink-700">Loading cart…</p>
                    </Card>
                </Container>
            </div>
        );
    }

    return (
        // Page wrapper with vertical spacing
        <div className="py-10">
            <Container>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-ink-500">Cart</p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">
                            Your selection
                        </h1>
                        <p className="mt-2 text-sm text-ink-600">
                            Client-side cart only. No payment integration.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="secondary" onClick={clearCart} disabled={!hasItems}>
                            Clear
                        </Button>
                        <Button href="/shop">Continue shopping</Button>
                    </div>
                </div>

                <div className="mt-6 grid gap-4 lg:grid-cols-3">
                    {/* Items */}
                    <div className="space-y-4 lg:col-span-2">
                        {!hasItems ? (
                            <Card className="p-8">
                                <p className="text-sm text-ink-700">Your cart is empty.</p>
                                <p className="mt-2 text-sm text-ink-600">
                                    Explore the essentials and add items to your selection.
                                </p>
                                <div className="mt-4">
                                    <Button href="/shop">Go to shop</Button>
                                </div>
                            </Card>
                        ) : (
                            items.map((item) => (
                                <Card key={item.slug} className="p-5">
                                    <div className="flex gap-4">
                                        <Link
                                            href={`/shop/${item.slug}`}
                                            className="relative h-20 w-20 overflow-hidden rounded-2xl bg-ink-50"
                                            aria-label={`View ${item.name}`}
                                        >
                                            <Image
                                                src={item.imageUrl}
                                                alt={item.name}
                                                fill
                                                sizes="80px"
                                                className="object-cover"
                                            />
                                        </Link>

                                        <div className="flex-1">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="min-w-0">
                                                    <Link
                                                        href={`/shop/${item.slug}`}
                                                        className="block text-sm font-medium text-ink-900 hover:underline"
                                                    >
                                                        {item.name}
                                                    </Link>
                                                    <p className="mt-1 text-sm text-ink-600">
                                                        €{item.price.toFixed(2)}
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.slug)}
                                                    className="text-xs text-ink-500 hover:text-ink-900"
                                                >
                                                    Remove
                                                </button>
                                            </div>

                                            <div className="mt-4 flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQty(item.slug, item.qty - 1)}
                                                        className="h-9 w-9 rounded-2xl border border-[var(--color-border)] bg-white hover:bg-ink-50"
                                                        aria-label="Decrease quantity"
                                                    >
                                                        −
                                                    </button>

                                                    <span className="min-w-8 text-center text-sm text-ink-900">
                                                        {item.qty}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() => updateQty(item.slug, item.qty + 1)}
                                                        className="h-9 w-9 rounded-2xl border border-[var(--color-border)] bg-white hover:bg-ink-50"
                                                        aria-label="Increase quantity"
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                <p className="text-sm font-medium text-ink-900">
                                                    €{(item.price * item.qty).toFixed(2)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>

                    {/* Summary */}
                    <Card className="h-fit p-6">
                        <p className="text-sm font-medium text-ink-900">Summary</p>

                        <div className="mt-4 flex items-center justify-between text-sm">
                            <span className="text-ink-700">Total</span>
                            <span className="font-medium text-ink-900">
                                €{computedTotal.toFixed(2)}
                            </span>
                        </div>

                        <p className="mt-4 text-xs text-ink-500">
                            Checkout is intentionally not implemented.
                        </p>

                        <div className="mt-6 flex flex-col gap-2">
                            <Button variant="secondary" onClick={clearCart} disabled={!hasItems}>
                                Reset cart
                            </Button>
                            <Button
                                onClick={() => alert("No payment integration by design.")}
                                disabled={!hasItems}
                            >
                                Continue
                            </Button>
                        </div>
                    </Card>
                </div>
            </Container>
        </div>
    );
}
