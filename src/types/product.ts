
/**
 * Raw product shape as stored in the database.
 * Mirrors the Supabase `products` table schema.
 */
export type DbProduct = {
    id: string;
    slug: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image_urls: string[];
    is_featured: boolean;
    created_at: string;
};

/**
 * Domain/UI-friendly product model.
 * Used across the application after mapping from DbProduct.
 */
export type Product = {
    id: string;
    slug: string;
    name: string;
    description: string;
    priceEUR: number;
    category: string;
    imageSrc: string; // internal path only (e.g. /products/serum.png)
    isFeatured: boolean;
};

/**
 * Input model used for create/update operations.
 * Represents validated data coming from admin forms.
 */
export type ProductInput = {
    slug: string;
    name: string;
    description: string;
    priceEUR: number;
    category: string;
    imageSrc: string; // internal only
    isFeatured?: boolean;
};
