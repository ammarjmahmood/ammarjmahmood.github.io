import { existsSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-provider';
import { LoopVideo } from '@/components/click/loop-video';

export const FILES = 'https://github.com/ammarjmahmood/ammarjmahmood.github.io/tree/main/hardware/click';

export function Shell({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen">
            <div className="mx-auto max-w-3xl px-5 pb-28 md:px-8">
                <header className="flex items-center justify-between py-6">
                    <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
                        <ArrowLeft className="h-4 w-4" />
                        ammar j mahmood
                    </Link>
                    <ThemeToggle />
                </header>
                <main>{children}</main>
            </div>
        </div>
    );
}

export function Title({ name, line, status }: { name: string; line: string; status: string }) {
    return (
        <div className="pt-8 md:pt-14">
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold leading-none tracking-tight md:text-7xl">{name}</h1>
            <p className="mt-4 text-lg text-foreground/80 md:text-xl">{line}</p>
            <p className="mt-3 text-sm text-muted-foreground">{status}</p>
        </div>
    );
}

export function Buttons({ items }: { items: { label: string; href: string; out?: boolean }[] }) {
    return (
        <div className="mt-6 flex flex-wrap gap-2 text-sm">
            {items.map(({ label, href, out }) => (
                <a
                    key={label}
                    href={href}
                    {...(out ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="rounded-full border border-foreground/20 px-4 py-2 transition-colors hover:bg-foreground hover:text-background"
                >
                    {label}
                </a>
            ))}
        </div>
    );
}

export function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
    return (
        <section id={id} className="scroll-mt-8 pt-20 md:pt-24">
            <h2 className="mb-5 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">{title}</h2>
            <div className="space-y-5 text-base leading-7 text-foreground/85">{children}</div>
        </section>
    );
}

export function Wide({ children }: { children: ReactNode }) {
    return <div className="lg:-mx-24">{children}</div>;
}

const frame = 'w-full rounded-xl bg-[#e4e4e0]';

export function Shot({ name, alt, note }: { name: string; alt: string; note?: ReactNode }) {
    return (
        <figure>
            <img src={`/click/${name}.webp`} alt={alt} width={1600} height={1000} loading="lazy" decoding="async" className={frame} />
            {note && <figcaption className="mt-2 text-sm leading-6 text-muted-foreground">{note}</figcaption>}
        </figure>
    );
}

const stills: Record<string, string> = { lock: 'cutaway', build: 'exploded', twin_turn: 'twin_belt', swap_ur5e: 'arm_ur5e', swap_so101: 'arm_so101', swap_rebot: 'arm_rebot' };

export function Clip({ name, alt, note }: { name: string; alt: string; note?: ReactNode }) {
    if (!existsSync(join(process.cwd(), 'public', 'click', `${name}.mp4`))) return <Shot name={stills[name]} alt={alt} note={note} />;
    return (
        <figure>
            <LoopVideo name={name} alt={alt} />
            {note && <figcaption className="mt-2 text-sm leading-6 text-muted-foreground">{note}</figcaption>}
        </figure>
    );
}

export function Table({ head, rows, caption }: { head: string[]; rows: ReactNode[][]; caption?: string }) {
    return (
        <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
            <table className={`w-full ${head.length > 3 ? 'min-w-[34rem]' : ''} border-collapse text-left text-sm leading-6`}>
                {caption && <caption className="mb-2 text-left text-sm text-muted-foreground">{caption}</caption>}
                <thead>
                    <tr className="border-b border-foreground/30">
                        {head.map((h) => <th key={h} scope="col" className="py-2 pr-4 align-bottom font-medium">{h}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r, i) => (
                        <tr key={i} className="border-b border-border">
                            {r.map((c, j) => j === 0
                                ? <th key={j} scope="row" className="py-2 pr-4 align-top font-normal text-muted-foreground">{c}</th>
                                : <td key={j} className="py-2 pr-4 align-top tabular-nums">{c}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function Steps({ items }: { items: ReactNode[] }) {
    return (
        <ol className="space-y-3">
            {items.map((item, i) => (
                <li key={i} className="flex gap-4">
                    <span className="w-5 shrink-0 text-right tabular-nums text-muted-foreground">{i + 1}</span>
                    <span>{item}</span>
                </li>
            ))}
        </ol>
    );
}

export function Points({ items }: { items: ReactNode[] }) {
    return (
        <ul className="space-y-3">
            {items.map((item, i) => (
                <li key={i} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/50" />
                    <span>{item}</span>
                </li>
            ))}
        </ul>
    );
}

export function A({ href, children }: { href: string; children: ReactNode }) {
    const out = href.startsWith('http');
    return (
        <a href={href} {...(out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground">
            {children}
        </a>
    );
}
