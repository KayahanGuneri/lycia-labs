import Link from 'next/link';
import { Container } from '@/components/Container';
import { NavLink } from '@/components/NavLink';

export function Header() {
    return (
        <header className="sticky top-0 z-50 border-b border-neutral-100 bg-white/80 backdrop-blur">
            <Container className="flex h-16 items-center justify-between">
                <Link href="/" className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-neutral-900 text-sm font-semibold text-white">
            L
          </span>
                    <div className="leading-tight">
                        <div className="text-sm font-semibold tracking-tight text-neutral-900">Lycia Labs</div>
                        <div className="text-xs text-neutral-500">Premium cosmetics</div>
                    </div>
                </Link>

                {/* Desktop nav */}
                <nav className="hidden items-center gap-1 md:flex">
                    <NavLink href="/shop" label="Shop" />
                    <NavLink href="/about" label="About" />
                    <NavLink href="/contact" label="Contact" />
                    <NavLink href="/admin" label="Admin" emphasis />
                    <NavLink href="/cart" label="Cart" />
                </nav>

                {/* Mobile quick actions (keeps Header as a Server Component) */}
                <div className="flex items-center gap-2 md:hidden">
                    <Link
                        href="/cart"
                        className="rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-900 hover:bg-neutral-50"
                    >
                        Cart
                    </Link>
                    <Link
                        href="/shop"
                        className="rounded-xl bg-neutral-900 px-3 py-2 text-sm text-white hover:bg-neutral-800"
                    >
                        Shop
                    </Link>
                </div>
            </Container>
        </header>
    );
}
