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

export type ProductInput = {
    slug: string;
    name: string;
    description: string;
    priceEUR: number;
    category: string;
    imageSrc: string; // internal only
    isFeatured?: boolean;
};
