import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";

export default function ContactPage() {
    return (
        // Page wrapper with vertical spacing
        <div className="py-10">
            <Container>
                <p className="text-xs uppercase tracking-[0.22em] text-ink-500">Contact</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">Reach us</h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
                    For product questions, collaborations, or press requests, use the details below.
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    <Card className="p-6">
                        <p className="text-sm font-medium text-ink-900">Email</p>
                        <p className="mt-2 text-sm text-ink-600">hello@lycia-labs.com</p>
                    </Card>

                    <Card className="p-6">
                        <p className="text-sm font-medium text-ink-900">Location</p>
                        <p className="mt-2 text-sm text-ink-600">Türkiye</p>
                    </Card>
                </div>

                <Card className="mt-4 p-6">
                    <p className="text-sm font-medium text-ink-900">Notes</p>
                    <p className="mt-2 text-sm text-ink-600">
                        This website intentionally does not include payment processing. Shopping cart is client-side only.
                    </p>
                </Card>
            </Container>
        </div>
    );
}
