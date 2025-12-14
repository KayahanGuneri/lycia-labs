// src/components/shop/ProductCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";

export type ProductCardModel = {
    slug: string;
    name: string;
    priceEUR: number;
    imageSrc: string;
    categoryLabel?: string;
    subtitle?: string;      // null yok
    description?: string;   // null yok
};

type ProductCardProps = {
    product: ProductCardModel;
};

export function ProductCard({ product }: ProductCardProps) {
    return (
        <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-soft">
            <Link href={`/shop/${product.slug}`} className="block">
                <div className="relative aspect-[4/3] w-full bg-ink-50">
                    <Image
                        src={product.imageSrc}
                        alt={product.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-cover"
                    />
                </div>

                <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium text-ink-900">{product.name}</p>

                        {product.categoryLabel ? (
                            <span className="shrink-0 rounded-full border border-[var(--color-border)] bg-white px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-700">
                {product.categoryLabel}
              </span>
                        ) : null}
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm text-ink-600">
                        {product.subtitle ?? product.description ?? ""}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-sm font-semibold text-ink-900">
                            €{product.priceEUR.toFixed(2)}
                        </p>
                        <span className="text-xs text-ink-600 underline">View details</span>
                    </div>
                </div>
            </Link>
        </div>
    );
}
