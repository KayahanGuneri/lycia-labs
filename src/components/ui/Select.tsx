type Option = { value: string; label: string };

type Props = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: Option[];
};

export function Select({ label, value, onChange, options }: Props) {
    return (
        <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.2em] text-ink-500">
                {label}
            </label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-11 w-full rounded-2xl border border-ink-200 bg-white px-3 text-sm text-ink-900 outline-none focus:ring-2 focus:ring-ink-200"
            >
                {options.map((o) => (
                    <option key={o.value} value={o.value}>
                        {o.label}
                    </option>
                ))}
            </select>
        </div>
    );
}
