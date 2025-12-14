"use client";

import { supabase } from "@/lib/supabaseClient";
import type { DbProduct, Product, ProductInput } from "@/types/product";

// Generic "thenable" type so this utility can wrap Supabase query promises cleanly
type Thenable<T> = PromiseLike<T>;


/**
 * Wraps any promise-like operation with a timeout.
 * Useful for surfacing network / key / URL issues quickly in the UI.
 */
function withTimeout<T>(thenable: Thenable<T>, ms: number, label: string): Promise<T> {
    return new Promise<T>((resolve, reject) => {
        const id = setTimeout(() => {
            reject(
                new Error(`${label} timed out after ${ms}ms. Check Supabase URL/keys and network.`)
            );
        }, ms);

        thenable.then(
            (v) => {
                clearTimeout(id);
                resolve(v);
            },
            (e) => {
                clearTimeout(id);
                reject(e);
            }
        );
    });
}


/**
 * Enforces that product images are served from internal paths only.
 * This prevents external URLs from being stored/used accidentally.
 */
function assertInternalImagePath(src: string): void {
    if (!src.startsWith("/")) {
        throw new Error(`Invalid imageSrc: must be an internal path starting with "/". Got: ${src}`);
    }
}


/**
 * Converts a raw database row into the UI/domain Product model.
 * Includes basic data integrity checks (image path, required fields).
 */
function dbToProduct(p: DbProduct): Product {
    const imageSrc = (p.image_urls?.[0] ?? "").trim();
    if (!imageSrc) {
        throw new Error(
            `Product "${p.slug}" has no image_urls[0]. Please set an internal /products/*.png path.`
        );
    }
    assertInternalImagePath(imageSrc);

    return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        description: p.description,
        priceEUR: Number(p.price),
        category: (p.category ?? "").trim(),
        imageSrc,
        isFeatured: Boolean(p.is_featured),
    };
}


/**
 * Validates and maps an incoming ProductInput into a DB payload.
 * Keeps field normalization (trim/number coercion) in one place.
 */
function inputToDb(
    input: ProductInput
): Pick<
    DbProduct,
    "slug" | "name" | "description" | "price" | "category" | "image_urls" | "is_featured"
> {
    const slug = input.slug.trim();
    const name = input.name.trim();
    const description = input.description.trim();
    const category = input.category.trim();

    // Required fields
    if (!slug) throw new Error("ProductInput.slug is required.");
    if (!name) throw new Error("ProductInput.name is required.");
    if (!description) throw new Error("ProductInput.description is required.");
    if (!category) throw new Error("ProductInput.category is required.");

    // Price must be a finite number (prevents NaN/Infinity)
    if (!Number.isFinite(input.priceEUR)) throw new Error("ProductInput.priceEUR must be a finite number.");

    // Image must be an internal path (no external URLs)
    const imageSrc = input.imageSrc.trim();
    if (!imageSrc) throw new Error("ProductInput.imageSrc is required.");
    assertInternalImagePath(imageSrc);

    return {
        slug,
        name,
        description,
        price: Number(input.priceEUR),
        category,
        image_urls: [imageSrc],
        is_featured: Boolean(input.isFeatured),
    };
}

/**
 * Lists products from Supabase, optionally filtered by category.
 */
export async function listProducts(params?: { category?: string }): Promise<Product[]> {
    const category = params?.category?.trim();

    // Base query: newest first
    let q = supabase.from("products").select("*").order("created_at", { ascending: false });

    // Optional category filter (treat "all" as no filter)
    if (category && category.toLowerCase() !== "all") {
        q = q.eq("category", category);
    }

    const { data, error } = await withTimeout(q, 8000, "listProducts");
    if (error) throw new Error(`listProducts failed: ${error.message}`);

    return ((data ?? []) as DbProduct[]).map(dbToProduct);
}

/**
 * Collects unique category names from products.
 * Returned list is sorted for stable UI presentation.
 */

export async function listCategories(): Promise<string[]> {
    const q = supabase.from("products").select("category");

    const { data, error } = await withTimeout(q, 8000, "listCategories");
    if (error) throw new Error(`listCategories failed: ${error.message}`);

    const categories = new Set<string>();
    for (const row of (data ?? []) as Array<{ category: string | null }>) {
        const c = (row.category ?? "").trim();
        if (c) categories.add(c);
    }

    return Array.from(categories).sort((a, b) => a.localeCompare(b));
}

/**
 * Fetches a single product by slug.
 * Returns null when no row exists.
 */

export async function getProductBySlug(slug: string): Promise<Product | null> {
    const s = slug.trim();
    if (!s) throw new Error("getProductBySlug: slug is required.");

    const q = supabase.from("products").select("*").eq("slug", s).maybeSingle();

    const { data, error } = await withTimeout(q, 8000, "getProductBySlug");
    if (error) throw new Error(`getProductBySlug failed: ${error.message}`);
    if (!data) return null;

    return dbToProduct(data as DbProduct);
}

/**
 * Lists featured products with a defensive limit.
 */
export async function getFeaturedProducts(limit = 6): Promise<Product[]> {
    const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 6;

    const q = supabase
        .from("products")
        .select("*")
        .eq("is_featured", true)
        .order("created_at", { ascending: false })
        .limit(safeLimit);

    const { data, error } = await withTimeout(q, 8000, "getFeaturedProducts");
    if (error) throw new Error(`getFeaturedProducts failed: ${error.message}`);

    return ((data ?? []) as DbProduct[]).map(dbToProduct);
}

/**
 * Admin helper: creates a new product row and returns the created product.
 */
export async function adminCreateProduct(input: ProductInput): Promise<Product> {
    const payload = inputToDb(input);

    const q = supabase.from("products").insert(payload).select("*").single();

    const { data, error } = await withTimeout(q, 8000, "adminCreateProduct");
    if (error) throw new Error(`adminCreateProduct failed: ${error.message}`);

    return dbToProduct(data as DbProduct);
}

/**
 * Admin helper: updates an existing product row and returns the updated product.
 */

export async function adminUpdateProduct(id: string, input: ProductInput): Promise<Product> {
    const productId = id.trim();
    if (!productId) throw new Error("adminUpdateProduct: id is required.");

    const payload = inputToDb(input);

    const q = supabase.from("products").update(payload).eq("id", productId).select("*").single();

    const { data, error } = await withTimeout(q, 8000, "adminUpdateProduct");
    if (error) throw new Error(`adminUpdateProduct failed: ${error.message}`);

    return dbToProduct(data as DbProduct);
}

/**
 * Admin helper: deletes a product row by id.
 */
export async function adminDeleteProduct(id: string): Promise<void> {
    const productId = id.trim();
    if (!productId) throw new Error("adminDeleteProduct: id is required.");

    const q = supabase.from("products").delete().eq("id", productId);

    const { error } = await withTimeout(q, 8000, "adminDeleteProduct");
    if (error) throw new Error(`adminDeleteProduct failed: ${error.message}`);
}
