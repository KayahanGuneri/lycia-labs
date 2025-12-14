"use client";

import { useEffect, useMemo, useState } from "react";

import { Container } from "@/components/ui/Container";
import { CategoryFilter, type CategoryOption } from "@/components/shop/CategoryFilter";
import { ProductCard, type ProductCardModel } from "@/components/shop/ProductCard";

import { listProducts, listCategories } from "@/data/products";
import type { Product } from "@/types/product";


/**
 * Shop-ready model used by the UI.
 * Extends the product card model with a normalized category key.
 */
type ShopProduct = ProductCardModel & {
    category: string; // normalized key
};

/**
 * Normalizes category strings for consistent comparisons.
 */
function normalizeCategoryKey(raw: string) {
    return raw.trim().toLowerCase();
}

/**
 * Converts a raw category value into a user-friendly label.
 */
function toCategoryLabel(raw: string) {
    const s = raw.trim();
    if (!s) return "Other";
    return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

/**
 * Maps a domain Product into the UI model used by the shop grid.
 */
function productToShopModel(p: Product): ShopProduct {
    return {
        slug: p.slug,
        name: p.name,
        priceEUR: p.priceEUR,
        imageSrc: p.imageSrc,
        category: normalizeCategoryKey(p.category),
        categoryLabel: toCategoryLabel(p.category),
        description: p.description,
        subtitle: undefined,
    };
}

export default function ShopPage() {
    // Selected filter value ("all" means no filtering)
    const [selectedCategory, setSelectedCategory] = useState<string>("all");

    // Loading, data, and error state
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [products, setProducts] = useState<ShopProduct[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        // Load categories and products in parallel
        async function load() {
            setIsLoading(true);
            setError(null);

            try {
                const [cats, rows] = await Promise.all([listCategories(), listProducts()]);
                if (!mounted) return;

                setCategories(cats);
                setProducts(rows.map(productToShopModel));
            } catch (e: unknown) {
                const message = e instanceof Error ? e.message : "Failed to load products";
                if (mounted) setError(message);
            } finally {
                if (mounted) setIsLoading(false);
            }
        }

        load();

        // Guard against state updates after unmount
        return () => {
            mounted = false;
        };
    }, []);

    // Build category filter options from dynamic categories
    const categoryOptions: CategoryOption[] = useMemo(() => {
        const dynamic = categories
            .map((c) => ({ value: normalizeCategoryKey(c), label: toCategoryLabel(c) }))
            .sort((a, b) => a.label.localeCompare(b.label));

        return [{ value: "all", label: "All" }, ...dynamic];
    }, [categories]);

    // Filter products by selected category
    const filtered = useMemo(() => {
        if (selectedCategory === "all") return products;
        return products.filter((p) => p.category === selectedCategory);
    }, [products, selectedCategory]);

    return (
        <section className="py-10">
            <Container>
                <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div className="max-w-2xl">
                        <p className="text-[11px] uppercase tracking-[0.22em] text-ink-500">Shop</p>
                        <h1 className="mt-2 text-3xl tracking-tight text-ink-900 md:text-4xl">Essentials</h1>
                        <p className="mt-3 text-sm leading-relaxed text-ink-600">
                            A small, deliberate lineup—focused on texture, finish, and daily consistency.
                        </p>
                    </div>

                    <div className="w-full md:w-auto">
                        <CategoryFilter options={categoryOptions} value={selectedCategory} onChange={setSelectedCategory} />
                    </div>
                </header>

                <div className="mt-8">
                    {isLoading ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-soft"
                                >
                                    <div className="relative aspect-[4/3] w-full bg-ink-50">
                                        <div className="absolute inset-0 animate-pulse bg-ink-100" />
                                    </div>
                                    <div className="p-5">
                                        <div className="h-4 w-2/3 animate-pulse rounded bg-ink-100" />
                                        <div className="mt-3 h-3 w-1/2 animate-pulse rounded bg-ink-100" />
                                        <div className="mt-6 h-4 w-20 animate-pulse rounded bg-ink-100" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-soft">
                            <p className="text-sm font-medium text-ink-900">Could not load products</p>
                            <p className="mt-2 text-sm text-ink-600">{error}</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-soft">
                            <p className="text-sm font-medium text-ink-900">No products found</p>
                            <p className="mt-2 text-sm text-ink-600">Try clearing the filter.</p>
                            <button
                                type="button"
                                onClick={() => setSelectedCategory("all")}
                                className="mt-4 inline-flex items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-xs font-medium tracking-[0.16em] uppercase text-ink-900 transition hover:bg-ink-50"
                            >
                                Clear filter
                            </button>
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {filtered.map((p) => (
                                <ProductCard key={p.slug} product={p} />
                            ))}
                        </div>
                    )}
                </div>
            </Container>
        </section>
    );
}
