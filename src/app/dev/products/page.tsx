'use client';

import React from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';


/**
 * Local product shape used only for development/debug purposes.
 * Mirrors the products table schema.
 */
type Product = {
    id: string;
    slug: string;
    name: string;
    description: string;
    price: string;
    category: string;
    image_urls: string[];
    is_featured: boolean;
    created_at: string;
};

export default function DevProductsPage() {
    // Raw rows fetched from the database
    const [rows, setRows] = React.useState<Product[]>([]);

    // Error state for failed fetches
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        // Fetch products once on mount
        const run = async () => {
            try {
                // Create Supabase client scoped to the browser
                const supabase = createSupabaseBrowserClient();

                // Fetch all products ordered by creation date
                const { data, error } = await supabase
                    .from('products')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (error) throw error;

                // Store raw rows for inspection
                setRows((data ?? []) as Product[]);
            } catch (e) {
                // Normalize unknown errors into a readable string
                setError(e instanceof Error ? e.message : String(e));
            }
        };

        void run();
    }, []);

    return (
        <main className="p-6">
            <h1 className="text-xl font-semibold">Dev / Products</h1>

            {error ? (
                <pre className="mt-4 rounded border p-3 text-sm">{error}</pre>
            ) : (
                <pre className="mt-4 rounded border p-3 text-sm">
          {JSON.stringify(rows, null, 2)}
        </pre>
            )}
        </main>
    );
}
