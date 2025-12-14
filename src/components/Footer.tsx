import { Container } from '@/components/Container';

export function Footer() {
    return (
        <footer className="border-t border-neutral-100 py-10">
            <Container className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <p className="text-sm font-medium text-neutral-900">Lycia Labs</p>
                    <p className="text-sm text-neutral-500">Premium minimal cosmetics experience.</p>
                </div>

                <div className="text-sm text-neutral-500">
                    © {new Date().getFullYear()} Lycia Labs. All rights reserved.
                </div>
            </Container>
        </footer>
    );
}
