/*
"use client";


import { supabase } from "@/lib/supabaseClient";
import type { DbProduct } from "@/types/product";

export async function listProducts(): Promise<DbProduct[]> {
    const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []) as DbProduct[];
}

export async function getProductBySlug(slug: string): Promise<DbProduct | null> {
    const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

    if (error) throw error;
    return (data ?? null) as DbProduct | null;
}


*/