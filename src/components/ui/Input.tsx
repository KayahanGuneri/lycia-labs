import * as React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    hint?: string;
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
    { className, label, hint, id, ...props },
    ref
) {
    const inputId = id ?? React.useId();

    return (
        <label className="grid gap-2 text-sm text-[var(--color-ink)]" htmlFor={inputId}>
            {label ? <span className="text-sm font-medium">{label}</span> : null}
            <input
                ref={ref}
                id={inputId}
                className={[
                    "h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4",
                    "text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]",
                    "outline-none transition focus:border-[var(--color-ink)]",
                    className ?? "",
                ].join(" ")}
                {...props}
            />
            {hint ? <span className="text-xs text-[var(--color-ink-muted)]">{hint}</span> : null}
        </label>
    );
});
