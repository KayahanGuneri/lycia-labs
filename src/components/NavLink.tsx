import Link from 'next/link';

type Props = {
    href: string;
    label: string;
    emphasis?: boolean;
};

export function NavLink({ href, label, emphasis }: Props) {
    return (
        <Link
            href={href}
            className={[
                'rounded-xl px-3 py-2 text-sm transition',
                emphasis
                    ? 'text-neutral-900 hover:bg-neutral-100'
                    : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900',
            ].join(' ')}
        >
            {label}
        </Link>
    );
}
