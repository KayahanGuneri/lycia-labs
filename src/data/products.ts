// src/data/products.ts
"use client";

import { supabase } from "@/lib/supabaseClient";
import type { DbProduct, Product, ProductInput } from "@/types/product";

type Thenable<T> = PromiseLike<T>;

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

function assertInternalImagePath(src: string): void {
    if (!src.startsWith("/")) {
        throw new Error(`Invalid imageSrc: must be an internal path starting with "/". Got: ${src}`);
    }
}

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

    if (!slug) throw new Error("ProductInput.slug is required.");
    if (!name) throw new Error("ProductInput.name is required.");
    if (!description) throw new Error("ProductInput.description is required.");
    if (!category) throw new Error("ProductInput.category is required.");
    if (!Number.isFinite(input.priceEUR)) throw new Error("ProductInput.priceEUR must be a finite number.");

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

export async function listProducts(params?: { category?: string }): Promise<Product[]> {
    const category = params?.category?.trim();

    let q = supabase.from("products").select("*").order("created_at", { ascending: false });

    if (category && category.toLowerCase() !== "all") {
        q = q.eq("category", category);
    }

    const { data, error } = await withTimeout(q, 8000, "listProducts");
    if (error) throw new Error(`listProducts failed: ${error.message}`);

    return ((data ?? []) as DbProduct[]).map(dbToProduct);
}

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

export async function getProductBySlug(slug: string): Promise<Product | null> {
    const s = slug.trim();
    if (!s) throw new Error("getProductBySlug: slug is required.");

    const q = supabase.from("products").select("*").eq("slug", s).maybeSingle();

    const { data, error } = await withTimeout(q, 8000, "getProductBySlug");
    if (error) throw new Error(`getProductBySlug failed: ${error.message}`);
    if (!data) return null;

    return dbToProduct(data as DbProduct);
}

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

export async function adminCreateProduct(input: ProductInput): Promise<Product> {
    const payload = inputToDb(input);

    const q = supabase.from("products").insert(payload).select("*").single();

    const { data, error } = await withTimeout(q, 8000, "adminCreateProduct");
    if (error) throw new Error(`adminCreateProduct failed: ${error.message}`);

    return dbToProduct(data as DbProduct);
}

export async function adminUpdateProduct(id: string, input: ProductInput): Promise<Product> {
    const productId = id.trim();
    if (!productId) throw new Error("adminUpdateProduct: id is required.");

    const payload = inputToDb(input);

    const q = supabase.from("products").update(payload).eq("id", productId).select("*").single();

    const { data, error } = await withTimeout(q, 8000, "adminUpdateProduct");
    if (error) throw new Error(`adminUpdateProduct failed: ${error.message}`);

    return dbToProduct(data as DbProduct);
}

export async function adminDeleteProduct(id: string): Promise<void> {
    const productId = id.trim();
    if (!productId) throw new Error("adminDeleteProduct: id is required.");

    const q = supabase.from("products").delete().eq("id", productId);

    const { error } = await withTimeout(q, 8000, "adminDeleteProduct");
    if (error) throw new Error(`adminDeleteProduct failed: ${error.message}`);
}
