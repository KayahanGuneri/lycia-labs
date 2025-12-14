"use client";

import * as React from "react";
import { useCartStore } from "@/store/cartStore";

export type AddToCartProduct = {
    productId: string;
    slug: string;
    name: string;
    price: number;
    imageUrl: string; // internal only
};

type AddToCartButtonProps = {
    product: AddToCartProduct;
    className?: string;
};

export function AddToCartButton({ product, className }: AddToCartButtonProps) {
    const addItem = useCartStore((s) => s.addItem);

    return (
        <button
            type="button"
            onClick={() => addItem(product, 1)}
            className={[
                "inline-flex w-full items-center justify-center rounded-full bg-[var(--color-ink)] px-5 py-3",
                "text-xs font-medium uppercase tracking-[0.16em] text-white transition hover:opacity-90 sm:w-auto",
                className ?? "",
            ]
                .join(" ")
                .trim()}
        >
            Add to cart
        </button>
    );
}
