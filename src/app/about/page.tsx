import Image from "next/image";

import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";

export default function AboutPage() {
    return (
        // Top-level wrapper with vertical spacing
        <div className="py-10">
            <Container>
                <p className="text-xs uppercase tracking-[0.22em] text-ink-500">About</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">
                    Lycia Labs
                </h1>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-600">
                    Inspired by Mediterranean calm and modern restraint, Lycia Labs focuses on a curated set of
                    essentials—quiet design, consistent finish, and a premium everyday routine.
                </p>

                <div className="mt-8 grid gap-4 lg:grid-cols-2">
                    <Card className="overflow-hidden p-0">
                        <div className="relative aspect-[4/3] w-full">
                            <Image src="/brand/showcase.png" alt="Lycia Labs showcase" fill className="object-cover" />
                        </div>
                    </Card>

                    <Card className="p-8">
                        <p className="text-sm font-medium text-ink-900">Our principles</p>
                        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-ink-600">
                            <li>Minimal selection, maximum consistency.</li>
                            <li>Texture-forward products designed for daily use.</li>
                            <li>Quiet premium design with Mediterranean warmth.</li>
                        </ul>
                    </Card>
                </div>
            </Container>
        </div>
    );
}
