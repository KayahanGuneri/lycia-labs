import type { PropsWithChildren } from 'react';

type Props = PropsWithChildren<{
    className?: string;
}>;

export function Container({ children, className }: Props) {
    return <div className={`container-safe ${className ?? ''}`.trim()}>{children}</div>;
}
