import type { ReactNode } from 'react';

type Tone = 'sky' | 'emerald' | 'amber' | 'orange' | 'rose' | 'violet';

const tones: Record<Tone, string> = {
    sky: 'bg-sky-500/10 text-sky-700 dark:text-sky-400',
    emerald: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    orange: 'bg-orange-500/10 text-orange-700 dark:text-orange-400',
    rose: 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
    violet: 'bg-violet-500/10 text-violet-700 dark:text-violet-400',
};

interface HeroChipProps {
    tone?: Tone;
    href?: string;
    wrap?: boolean;
    children: ReactNode;
}

export function HeroChip({ tone, href, wrap, children }: HeroChipProps) {
    const flow = wrap ? '[box-decoration-break:clone]' : 'whitespace-nowrap';
    const color = tone ? tones[tone] : 'bg-foreground/10 text-foreground';
    const base = `${flow} rounded-md px-1.5 py-0.5 ${color}`;

    if (href) {
        const external = href.startsWith('http');
        return (
            <a
                href={href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className={`${base} ring-1 ring-foreground/25 transition-opacity hover:opacity-70`}
            >
                {children}
            </a>
        );
    }

    return <span className={base}>{children}</span>;
}
