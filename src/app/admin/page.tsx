"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import type { DbProduct } from "@/types/product";

import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";


/**
 * Admin access state machine.
 * Keeps auth, permission, and ready states explicit.
 */
type AdminState =
    | { status: "loading" }
    | { status: "signed_out" }
    | { status: "forbidden"; email?: string }
    | { status: "ready"; email: string };


/**
 * Normalizes internal image paths.
 * Accepts either "products/x.png" or "/products/x.png"
 * and always returns a leading-slash path.
 */
function normalizeInternalImagePath(raw: string): string {
    const v = raw.trim();
    if (!v) return "";
    // allow either "products/serum.png" or "/products/serum.png"
    if (v.startsWith("/")) return v;
    return `/${v}`;
}

/**
 * Validates that the image path points to an internal product image.
 * External URLs and non-png assets are intentionally rejected.
 */

function isAllowedInternalImage(path: string): boolean {
    // Case constraint: do not use external images.
    // We enforce internal /products/*.png only.
    return /^\/products\/[a-z0-9._-]+\.png$/i.test(path);
}

export default function AdminPage() {
    // Router for redirects and navigation
    const router = useRouter();

    // Admin/auth state
    const [admin, setAdmin] = useState<AdminState>({ status: "loading" });
    // Product list state
    const [products, setProducts] = useState<DbProduct[]>([]);
    // Currently edited product (null = create mode)
    const [editing, setEditing] = useState<DbProduct | null>(null);

    /* -------------------- FORM STATE -------------------- */
    const [name, setName] = useState("");
    const [slug, setSlug] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [category, setCategory] = useState("");
    const [isFeatured, setIsFeatured] = useState(false);

    // Image path is stored explicitly instead of uploading files
    const [imagePath, setImagePath] = useState<string>("/products/serum.png");

    /* -------------------- AUTH -------------------- */

    /**
     * Resolves current user and checks admin access
     * against the admin_users table.
     */
    async function bootstrapAdmin() {
        const { data } = await supabase.auth.getUser();
        const user = data.user;

        // User is not authenticated
        if (!user?.email) {
            setAdmin({ status: "signed_out" });
            router.replace("/account/sign-in");
            return;
        }

        // Check admin whitelist
        const { data: adminRow, error } = await supabase
            .from("admin_users")
            .select("email")
            .eq("email", user.email)
            .maybeSingle();

        if (error || !adminRow) {
            setAdmin({ status: "forbidden", email: user.email });
            return;
        }

        // User is authenticated and authorized
        setAdmin({ status: "ready", email: user.email });
        await refreshProducts();
    }

    // Run auth bootstrap once on mount
    useEffect(() => {
        bootstrapAdmin();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /**
     * Signs out the current admin user
     * and redirects to sign-in.
     */
    async function signOut() {
        await supabase.auth.signOut();
        router.replace("/account/sign-in");
    }

    /* -------------------- PRODUCTS -------------------- */


    /**
     * Fetches all products ordered by creation date.
     */
    async function refreshProducts() {
        const { data, error } = await supabase
            .from("products")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;
        setProducts((data ?? []) as DbProduct[]);
    }

    /**
     * Populates the form with an existing product
     * to enable edit mode.
     */

    function fillForm(p: DbProduct) {
        setEditing(p);
        setName(p.name);
        setSlug(p.slug);
        setDescription(p.description);
        setPrice(String(p.price));
        setCategory(p.category);
        setIsFeatured(p.is_featured);

        const first = p.image_urls?.[0] ?? "";
        setImagePath(first || "/products/serum.png");
    }

    /**
     * Resets form back to create mode.
     */

    function resetForm() {
        setEditing(null);
        setName("");
        setSlug("");
        setDescription("");
        setPrice("");
        setCategory("");
        setIsFeatured(false);
        setImagePath("/products/serum.png");
    }

    // Normalized image path derived from raw input
    const normalizedImagePath = useMemo(
        () => normalizeInternalImagePath(imagePath),
        [imagePath]
    );

    // Image validation result
    const imageOk = useMemo(
        () => isAllowedInternalImage(normalizedImagePath),
        [normalizedImagePath]
    );

    // Overall form validity
    const canSubmit = useMemo(() => {
        return (
            name.trim().length > 0 &&
            slug.trim().length > 0 &&
            description.trim().length > 0 &&
            category.trim().length > 0 &&
            !Number.isNaN(Number(price)) &&
            imageOk
        );
    }, [name, slug, description, price, category, imageOk]);

    /**
     * Creates or updates a product depending on edit state.
     */
    async function saveProduct() {
        if (!canSubmit) return;

        const payload: Pick<
            DbProduct,
            "name" | "slug" | "description" | "price" | "category" | "is_featured" | "image_urls"
        > = {
            name: name.trim(),
            slug: slug.trim(),
            description: description.trim(),
            price: Number(price),
            category: category.trim(),
            is_featured: isFeatured,
            image_urls: [normalizedImagePath], // NEW: always set
        };

        const { error } = editing
            ? await supabase.from("products").update(payload).eq("id", editing.id)
            : await supabase.from("products").insert(payload);

        if (error) {
            alert(error.message);
            return;
        }

        resetForm();
        await refreshProducts();
    }

    /**
     * Deletes a product after confirmation.
     */
    async function deleteProduct(id: string) {
        if (!confirm("Delete product?")) return;
        await supabase.from("products").delete().eq("id", id);
        await refreshProducts();
    }

    /* -------------------- UI -------------------- */

    // Guard UI for non-ready admin states
    if (admin.status !== "ready") {
        return (
            <Container className="py-10">
                <Card className="p-6">
                    {admin.status === "loading" && "Loading..."}
                    {admin.status === "signed_out" && "Please sign in"}
                    {admin.status === "forbidden" && `Access denied (${admin.email})`}
                </Card>
            </Container>
        );
    }

    return (
        <Container className="py-10">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-semibold">Admin Dashboard</h1>
                    <p className="text-sm text-ink-600">Supabase Auth + admin_users</p>
                </div>
                <Button variant="secondary" onClick={signOut}>
                    Sign out
                </Button>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                {/* FORM */}
                <Card className="p-6">
                    <p className="font-medium">{editing ? "Edit product" : "Create product"}</p>

                    <div className="mt-4 space-y-3">
                        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
                        <Input label="Slug" value={slug} onChange={(e) => setSlug(e.target.value)} />
                        <Input label="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
                        <Input label="Price" value={price} onChange={(e) => setPrice(e.target.value)} />

                        {/* NEW: Image path (internal only) */}
                        <Input
                            label="Image path (internal)"
                            value={imagePath}
                            onChange={(e) => setImagePath(e.target.value)}
                        />
                        <div className="rounded-xl border border-[var(--color-border)] bg-white p-3 text-xs text-ink-600">
                            Allowed: <span className="font-medium">/products/*.png</span> (e.g.{" "}
                            <span className="font-medium">/products/serum.png</span>,{" "}
                            <span className="font-medium">/products/cream.png</span>)
                            <div className="mt-2">
                                {imageOk ? (
                                    <span className="text-ink-700">Image path OK: {normalizedImagePath}</span>
                                ) : (
                                    <span className="text-red-600">
                    Invalid image path. Must match /products/*.png and be internal.
                  </span>
                                )}
                            </div>
                        </div>

                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full rounded-xl border p-2 text-sm"
                            placeholder="Description"
                        />

                        <label className="flex gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={isFeatured}
                                onChange={(e) => setIsFeatured(e.target.checked)}
                            />
                            Featured
                        </label>

                        <Button onClick={saveProduct} disabled={!canSubmit}>
                            {editing ? "Update" : "Create"}
                        </Button>

                        {editing && (
                            <Button variant="secondary" onClick={resetForm}>
                                Cancel edit
                            </Button>
                        )}
                    </div>
                </Card>

                {/* LIST */}
                <Card className="p-6 lg:col-span-2">
                    <p className="font-medium mb-3">Products</p>

                    {products.map((p) => (
                        <div
                            key={p.id}
                            className="flex justify-between items-center border rounded-xl p-3 mb-2"
                        >
                            <div className="cursor-pointer" onClick={() => fillForm(p)}>
                                <p className="font-medium">{p.name}</p>
                                <p className="text-xs text-ink-500">
                                    /shop/{p.slug} • €{p.price}
                                </p>
                                <p className="text-xs text-ink-500">
                                    image: {p.image_urls?.[0] ?? "—"}
                                </p>
                            </div>

                            <Button variant="secondary" onClick={() => deleteProduct(p.id)}>
                                Delete
                            </Button>
                        </div>
                    ))}
                </Card>
            </div>
        </Container>
    );
}
