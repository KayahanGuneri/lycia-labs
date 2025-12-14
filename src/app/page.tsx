import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
    return (
        <div className="py-10">
            <Container>
                <section className="grid gap-8 lg:grid-cols-2 lg:items-center">
                    <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-ink-500">Lycia Labs</p>
                        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
                            Premium cosmetics, Mediterranean minimalism.
                        </h1>
                        <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-600">
                            Lycia Labs blends clean formulations with calm, coastal restraint—designed for daily rituals
                            and timeless shelves. Explore our essentials and build a simple routine.
                        </p>

                        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                            <Button asChild>
                                <Link href="/shop">Explore Shop</Link>
                            </Button>
                            <Button variant="secondary" asChild>
                                <Link href="/about">Brand Story</Link>
                            </Button>
                        </div>

                        <div className="mt-8 grid gap-3 sm:grid-cols-3">
                            <Card className="p-5">
                                <p className="text-sm font-medium text-ink-900">Coastal Aesthetic</p>
                                <p className="mt-2 text-sm text-ink-600">
                                    Bright, quiet, and refined—built for premium minimal UI.
                                </p>
                            </Card>
                            <Card className="p-5">
                                <p className="text-sm font-medium text-ink-900">Simple Routines</p>
                                <p className="mt-2 text-sm text-ink-600">
                                    A focused line that fits real life without complexity.
                                </p>
                            </Card>
                            <Card className="p-5">
                                <p className="text-sm font-medium text-ink-900">Lab Standard</p>
                                <p className="mt-2 text-sm text-ink-600">
                                    Clear composition, careful texture, consistent feel.
                                </p>
                            </Card>
                        </div>
                    </div>

                    <Card className="overflow-hidden p-0 shadow-soft">
                        <div className="relative aspect-[4/3] w-full">
                            <Image
                                src="/brand/hero.png"
                                alt="Lycia Labs hero"
                                fill
                                priority
                                className="object-cover"
                            />
                        </div>
                    </Card>
                </section>

                <section className="mt-10">
                    <Card className="overflow-hidden p-0">
                        <div className="grid gap-0 lg:grid-cols-2">
                            <div className="relative min-h-[260px]">
                                <Image
                                    src="/brand/showcase.png"
                                    alt="Lycia Labs showcase"
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            <div className="p-8">
                                <p className="text-xs uppercase tracking-[0.22em] text-ink-500">Featured</p>
                                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-900">
                                    Two essentials. One calm routine.
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-ink-600">
                                    Start with a lightweight serum and a balanced cream—simple steps, premium finish.
                                </p>

                                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                                    <Button variant="secondary" asChild>
                                        <Link href="/shop/lycia-revitalizing-serum">View Serum</Link>
                                    </Button>
                                    <Button variant="secondary" asChild>
                                        <Link href="/shop/lycia-anti-aging-cream">View Cream</Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                </section>
            </Container>
        </div>
    );
}
