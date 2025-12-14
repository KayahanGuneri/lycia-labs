import { Container } from "@/components/ui/Container";

export function Footer() {
    return (
        <footer className="border-t border-[var(--color-border)] py-10">
            <Container className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm font-semibold">Lycia Labs</p>
                    <p className="text-xs text-[var(--color-ink-muted)]">Premium minimal cosmetics experience.</p>
                </div>

                <p className="text-xs text-[var(--color-ink-muted)]">© {new Date().getFullYear()} Lycia Labs</p>
            </Container>
        </footer>
    );
}
