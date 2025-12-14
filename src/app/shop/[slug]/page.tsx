"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Container } from "@/components/ui/Container";
import { getProductBySlug } from "@/data/products";
import { AddToCartButton, type AddToCartProduct } from "@/components/product/AddToCartButton";

import type { Product } from "@/types/product";


/**
 * Maps a database product model to the cart-friendly shape.
 * Keeps cart logic decoupled from backend/domain details.
 */
function dbToAddToCartProduct(p: Product): AddToCartProduct {
    return {
        productId: p.id,
        slug: p.slug,
        name: p.name,
        price: Number(p.priceEUR),
        imageUrl: p.imageSrc,
    };
}

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
    // Loaded product data
    const [product, setProduct] = useState<Product | null>(null);

    // Loading and error states
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        // Fetch product details by slug
        async function load() {
            try {
                setLoading(true);
                setLoadError(null);

                const p = await getProductBySlug(params.slug);
                if (mounted) setProduct(p);
            } catch (e: unknown) {
                const message = e instanceof Error ? e.message : "Failed to load product.";
                if (mounted) setLoadError(message);
            } finally {
                if (mounted) setLoading(false);
            }
        }

        load();

        // Guard against state updates after unmount
        return () => {
            mounted = false;
        };
    }, [params.slug]);

    // Prepare cart model only when product is available
    const cartModel = useMemo(
        () => (product ? dbToAddToCartProduct(product) : null),
        [product]
    );

    // Loading state UI
    if (loading) {
        return (
            <section className="py-10">
                <Container>
                    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-soft">
                        <p className="text-sm text-ink-700">Loading...</p>
                    </div>
                </Container>
            </section>
        );
    }

    // Error state UI
    if (loadError) {
        return (
            <section className="py-10">
                <Container>
                    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-soft">
                        <p className="text-sm font-medium text-ink-900">Could not load product</p>
                        <p className="mt-2 text-sm text-ink-600">{loadError}</p>
                        <Link
                            href="/shop"
                            className="mt-4 inline-flex items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-ink-900 transition hover:bg-ink-50"
                        >
                            Back to shop
                        </Link>
                    </div>
                </Container>
            </section>
        );
    }

    // Not-found state (no error, but no product)
    if (!product) {
        return (
            <section className="py-10">
                <Container>
                    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-soft">
                        <p className="text-sm font-medium text-ink-900">Product not found.</p>
                        <p className="mt-2 text-sm text-ink-600">
                            The product you’re looking for may have been removed or the link is incorrect.
                        </p>
                        <Link
                            href="/shop"
                            className="mt-4 inline-flex items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-ink-900 transition hover:bg-ink-50"
                        >
                            Back to shop
                        </Link>
                    </div>
                </Container>
            </section>
        );
    }

    return (
        <section className="py-10">
            <Container>
                <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
                    {/* Media */}
                    <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-soft">
                        <div className="relative aspect-[4/3] w-full bg-ink-50">
                            <Image
                                src={product.imageSrc}
                                alt={product.name}
                                fill
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                className="object-cover"
                                priority
                            />
                        </div>
                    </div>

                    {/* Content */}
                    <div>
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <p className="text-[11px] uppercase tracking-[0.22em] text-ink-500">
                                    {product.category || "Other"}
                                </p>
                                <h1 className="mt-2 text-3xl tracking-tight text-ink-900 md:text-4xl">
                                    {product.name}
                                </h1>
                            </div>

                            <span className="shrink-0 rounded-full border border-[var(--color-border)] bg-white px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-700">
                                €{Number(product.priceEUR).toFixed(2)}
                            </span>
                        </div>

                        <div className="mt-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-soft">
                            <p className="text-sm leading-relaxed text-ink-700">{product.description}</p>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                                {cartModel ? <AddToCartButton product={cartModel} /> : null}

                                <Link
                                    href="/cart"
                                    className="inline-flex w-full items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-ink-900 transition hover:bg-ink-50 sm:w-auto"
                                >
                                    View cart
                                </Link>

                                <Link
                                    href="/shop"
                                    className="inline-flex w-full items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-ink-900 transition hover:bg-ink-50 sm:w-auto"
                                >
                                    Back to shop
                                </Link>
                            </div>

                            <p className="mt-4 text-xs text-ink-500">No payment integration. Cart is stored client-side.</p>
                        </div>
                    </div>
                </div>
            </Container>
        </section>
    );
}
