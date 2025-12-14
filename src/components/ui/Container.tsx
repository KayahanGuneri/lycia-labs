import type { PropsWithChildren } from "react";

type ContainerProps = PropsWithChildren<{
    className?: string;
}>;

export function Container({ className, children }: ContainerProps) {
    return <div className={`container-safe ${className ?? ""}`.trim()}>{children}</div>;
}
