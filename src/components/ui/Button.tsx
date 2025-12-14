"use client";

import * as React from "react";
import Link from "next/link";

type Variant = "primary" | "secondary" | "ghost";

type CommonProps = {
    variant?: Variant,
    className?: string,
    children: React.ReactNode,
    asChild?: boolean
};

type ButtonAsButton = CommonProps &
    React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
};

type ButtonAsLink = CommonProps & {
    href: string;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

export type ButtonProps = ButtonAsButton | ButtonAsLink;

function stylesForVariant(variant: Variant) {
    const base =
        "inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] px-5 text-sm font-medium transition " +
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border)]";

    if (variant === "primary") {
        return (
            base +
            " bg-[var(--color-accent)] text-white hover:opacity-90 border border-[var(--color-accent)]"
        );
    }

    if (variant === "secondary") {
        return (
            base +
            " bg-white text-[var(--color-ink)] border border-[var(--color-border)] hover:border-[var(--color-ink)]"
        );
    }

    return base + " bg-transparent text-[var(--color-ink)] hover:bg-black/5";
}

export function Button(props: ButtonProps) {
    const {variant = "primary", className, children, ...rest} = props;

    const cls = [stylesForVariant(variant), className ?? ""].join(" ").trim();

    // Link
    if ("href" in props) {
        const {href, ...anchorProps} = rest as ButtonAsLink;
        return (
            <Link href={href} className={cls} {...anchorProps}>
                {children}
            </Link>
        );
    }

    // Button
    const btnProps = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
    return (
        <button className={cls} {...btnProps}>
            {children}
        </button>
    );
}
