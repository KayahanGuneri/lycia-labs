'use client';

import React from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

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
    const [rows, setRows] = React.useState<Product[]>([]);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const run = async () => {
            try {
                const supabase = createSupabaseBrowserClient();
                const { data, error } = await supabase
                    .from('products')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (error) throw error;
                setRows((data ?? []) as Product[]);
            } catch (e) {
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
