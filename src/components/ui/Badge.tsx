import type { PropsWithChildren } from "react";

export function Badge({ children }: PropsWithChildren) {
    return (
        <span className="inline-flex items-center rounded-2xl border border-ink-200 bg-white px-3 py-1 text-xs text-ink-700">
      {children}
    </span>
    );
}
