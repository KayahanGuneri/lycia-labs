"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";


/**
 * Single cart line item.
 * Image URLs are expected to be internal paths only.
 */
export type CartItem = {
    productId: string;
    slug: string;
    name: string;
    price: number; // EUR
    imageUrl: string; // must be internal path (e.g. /products/serum.png)
    qty: number;
};

/**
 * Cart store shape including state, actions, and derived selectors.
 */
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

/**
 * Client-side cart store backed by localStorage.
 * Uses Zustand with persistence enabled.
 */
export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            // Initial empty cart
            items: [],
            /**
             * Adds an item to the cart or increases quantity
             * if the item already exists.
             */
            addItem: (item, qty = 1) => {
                // Defensive quantity normalization
                const safeQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1;

                set((state) => {
                    const existing = state.items.find((i) => i.slug === item.slug);
                    // New cart entry
                    if (!existing) {
                        return { items: [...state.items, { ...item, qty: safeQty }] };
                    }
                    // Increment quantity for existing entry
                    return {
                        items: state.items.map((i) =>
                            i.slug === item.slug ? { ...i, qty: i.qty + safeQty } : i
                        ),
                    };
                });
            },


            /**
             * Removes an item completely from the cart.
             */
            removeItem: (slug) => {
                set((state) => ({ items: state.items.filter((i) => i.slug !== slug) }));
            },

            /**
             * Updates item quantity.
             * Setting qty to 0 or below removes the item.
             */
            updateQty: (slug, nextQty) => {
                const safeQty =
                    Number.isFinite(nextQty) && nextQty > 0 ? Math.floor(nextQty) : 0;

                set((state) => {
                    // Remove item when quantity is zero or invalid
                    if (safeQty <= 0) {
                        return { items: state.items.filter((i) => i.slug !== slug) };
                    }
                    // Replace quantity with normalized value
                    return {
                        items: state.items.map((i) =>
                            i.slug === slug ? { ...i, qty: safeQty } : i
                        ),
                    };
                });
            },

            /**
             * Clears all cart items.
             */
            clearCart: () => set({ items: [] }),

            /**
             * Returns total item count across all cart lines.
             */
            totalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),

            /**
             * Returns total cart price (price * qty).
             */
            totalPrice: () =>
                get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
        }),
        {
            // Storage key (versioned to avoid clashes with older implementations)
            name: "lycia-cart-v2", // new key to avoid conflicts with old Context cart
            version: 1,
        }
    )
);
