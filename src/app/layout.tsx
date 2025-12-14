// app/layout.tsx
import type { Metadata } from "next";
import { Tenor_Sans, Montserrat } from "next/font/google";

import "@/styles/globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Providers } from "./providers";

const headingFont = Tenor_Sans({
    subsets: ["latin"],
    weight: "400",
    variable: "--font-heading",
    display: "swap",
});

const bodyFont = Montserrat({
    subsets: ["latin"],
    weight: ["300", "400", "500"],
    variable: "--font-body",
    display: "swap",
});

const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
        default: "Lycia Labs",
        template: "%s | Lycia Labs",
    },
    description: "Premium cosmetics — Mediterranean minimalism.",
    openGraph: {
        type: "website",
        url: siteUrl,
        siteName: "Lycia Labs",
        title: "Lycia Labs",
        description: "Premium cosmetics — Mediterranean minimalism.",
        images: [
            {
                url: "/brand/hero.png",
                width: 1200,
                height: 630,
                alt: "Lycia Labs – Premium cosmetics",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Lycia Labs",
        description: "Premium cosmetics — Mediterranean minimalism.",
        images: ["/brand/hero.png"],
    },
};

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <html
            lang="en"
            className={`${headingFont.variable} ${bodyFont.variable}`}
        >
        <body>
        <Providers>
            <div className="min-h-dvh bg-[var(--color-bg)] text-[var(--color-ink)]">
                <Navbar />
                <main className="py-10">{children}</main>
                <Footer />
            </div>
        </Providers>
        </body>
        </html>
    );
}
