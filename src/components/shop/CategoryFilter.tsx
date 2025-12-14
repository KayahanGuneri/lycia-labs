"use client";

import React from "react";

export type CategoryOption = {
    value: string;
    label: string;
};

type CategoryFilterProps = {
    options: CategoryOption[];
    value: string;
    onChange: (next: string) => void;
};

export function CategoryFilter({ options, value, onChange }: CategoryFilterProps) {
    return (
        <div className="flex flex-wrap items-center gap-2">
            {options.map((opt) => {
                const isActive = opt.value === value;

                return (
                    <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChange(opt.value)}
                        className={[
                            "inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-medium uppercase",
                            "tracking-[0.16em] transition",
                            "border",
                            isActive
                                ? "border-ink-900 bg-ink-900 text-white"
                                : "border-[var(--color-border)] bg-white text-ink-900 hover:bg-ink-50"
                        ].join(" ")}
                        aria-pressed={isActive}
                    >
                        {opt.label}
                    </button>
                );
            })}
        </div>
    );
}
