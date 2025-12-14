import type { PropsWithChildren } from "react";

type CardProps = PropsWithChildren<{
    className?: string;
}>;

export function Card({ className, children }: CardProps) {
    return (
        <div
            className={[
                "rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)]",
                className ?? "",
            ].join(" ")}
        >
            {children}
        </div>
    );
}
