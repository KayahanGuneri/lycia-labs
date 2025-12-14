"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
    productId: string;
    slug: string;
    name: string;
    price: number; // EUR
    imageUrl: string; // must be internal path (e.g. /products/serum.png)
    qty: number;
};

type CartState = {
    items: CartItem[];

    // actions
    addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
    removeItem: (slug: string) => void;
    updateQty: (slug: string, nextQty: number) => void;
    clearCart: () => void;

    // selectors
    totalItems: () => number;
    totalPrice: () => number;
};

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],

            addItem: (item, qty = 1) => {
                const safeQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1;

                set((state) => {
                    const existing = state.items.find((i) => i.slug === item.slug);
                    if (!existing) {
                        return { items: [...state.items, { ...item, qty: safeQty }] };
                    }

                    return {
                        items: state.items.map((i) =>
                            i.slug === item.slug ? { ...i, qty: i.qty + safeQty } : i
                        ),
                    };
                });
            },

            removeItem: (slug) => {
                set((state) => ({ items: state.items.filter((i) => i.slug !== slug) }));
            },

            updateQty: (slug, nextQty) => {
                const safeQty =
                    Number.isFinite(nextQty) && nextQty > 0 ? Math.floor(nextQty) : 0;

                set((state) => {
                    if (safeQty <= 0) {
                        return { items: state.items.filter((i) => i.slug !== slug) };
                    }
                    return {
                        items: state.items.map((i) =>
                            i.slug === slug ? { ...i, qty: safeQty } : i
                        ),
                    };
                });
            },

            clearCart: () => set({ items: [] }),

            totalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),

            totalPrice: () =>
                get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
        }),
        {
            name: "lycia-cart-v2", // new key to avoid conflicts with old Context cart
            version: 1,
        }
    )
);
