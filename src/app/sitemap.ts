import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

    return [
        { url: `${siteUrl}/`, lastModified: new Date() },
        { url: `${siteUrl}/shop`, lastModified: new Date() },
        { url: `${siteUrl}/cart`, lastModified: new Date() },
        { url: `${siteUrl}/about`, lastModified: new Date() },
        { url: `${siteUrl}/contact`, lastModified: new Date() },
    ];
}
