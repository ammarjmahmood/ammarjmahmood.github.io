'use client';

import { useState, type PointerEvent } from 'react';
import data from '@/hardware/click/sim/results/conveyor.json';

type Row = (typeof data.rate)[number];
const series = [
    { kind: 'CLICK Twin', stroke: 'stroke-orange-600 dark:stroke-orange-500', fill: 'fill-orange-600 dark:fill-orange-500', swatch: 'bg-orange-600 dark:bg-orange-500', dash: undefined },
    { kind: 'One fixed tool', stroke: 'stroke-neutral-500', fill: 'fill-neutral-500', swatch: 'bg-neutral-500', dash: '2 5' },
    { kind: 'CLICK', stroke: 'stroke-foreground', fill: 'fill-foreground', swatch: 'bg-foreground', dash: undefined },
];

const charts = {
    rate: { rows: data.rate as Row[], x: (r: Row) => r.parts_per_minute, ticks: [10, 20, 30], min: 4, max: 40, log: false, axis: 'parts per minute, tools needed in random order' },
    batch: { rows: data.batch as Row[], x: (r: Row) => r.batch, ticks: [1, 5, 10, 25, 50, 100, 200], min: 1, max: 200, log: true, axis: 'parts in a row that need the same tool, 26 parts per minute' },
};

type View = keyof typeof charts;

const frames = {
    wide: { W: 640, H: 290, box: { l: 44, r: 112, t: 16, b: 30 } },
    narrow: { W: 350, H: 270, box: { l: 38, r: 98, t: 14, b: 30 } },
};

function Plot({ view, frame }: { view: View; frame: keyof typeof frames }) {
    const { W, H, box } = frames[frame];
    const { rows, x, ticks: all, min, max, log, axis } = charts[view];
    const ticks = frame === 'narrow' && view === 'batch' ? [1, 5, 25, 200] : all;
    const [at, setAt] = useState<number | null>(null);
    const lines = series.map((s) => ({ ...s, points: rows.filter((r) => r.kind === s.kind) }));
    const count = lines[0].points.length;
    const scale = (v: number) => {
        const u = log ? Math.log(v / min) / Math.log(max / min) : (v - min) / (max - min);
        return box.l + u * (W - box.l - box.r);
    };
    const sx = (r: Row) => scale(x(r));
    const sy = (v: number) => box.t + (1 - v) * (H - box.t - box.b);
    const near = (e: PointerEvent<SVGSVGElement>) => {
        const b = e.currentTarget.getBoundingClientRect();
        const px = ((e.clientX - b.left) / b.width) * W;
        let best = 0;
        for (let i = 1; i < count; i++) if (Math.abs(sx(lines[0].points[i]) - px) < Math.abs(sx(lines[0].points[best]) - px)) best = i;
        setAt(best);
    };
    const ends = lines.map((l) => ({ kind: l.kind, y: sy(l.points[count - 1].picked) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 17);
    const percent = (v: number) => `${Math.round(v * 100)}%`;

    return (
        <>
            <div className="relative">
                <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Share of parts picked against ${axis}`} className="h-auto w-full touch-pan-y" onPointerMove={near} onPointerDown={near} onPointerLeave={() => setAt(null)}>
                    {[0, 0.25, 0.5, 0.75, 1].map((v) => (
                        <g key={v}>
                            <line x1={box.l} x2={W - box.r} y1={sy(v)} y2={sy(v)} className={v === 0 ? 'stroke-foreground/40' : 'stroke-border'} />
                            <text x={box.l - 8} y={sy(v) + 4} textAnchor="end" className="fill-muted-foreground text-[12px]">{percent(v)}</text>
                        </g>
                    ))}
                    {ticks.map((t) => <text key={t} x={scale(t)} y={H - box.b + 18} textAnchor="middle" className="fill-muted-foreground text-[12px]">{t}</text>)}
                    {at !== null && <line x1={sx(lines[0].points[at])} x2={sx(lines[0].points[at])} y1={box.t} y2={H - box.b} className="stroke-foreground/30" />}
                    {lines.map((l) => (
                        <g key={l.kind}>
                            <polyline points={l.points.map((r) => `${sx(r)},${sy(r.picked)}`).join(' ')} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={l.dash} className={l.stroke} />
                            {(at === null ? [count - 1] : [at]).map((i) => <circle key={i} cx={sx(l.points[i])} cy={sy(l.points[i].picked)} r={4.5} strokeWidth={2} className={`${l.fill} stroke-background`} />)}
                        </g>
                    ))}
                    {ends.map((e) => <text key={e.kind} x={W - box.r + 12} y={e.y + 4} className="fill-foreground text-[13px]">{e.kind}</text>)}
                </svg>
                {at !== null && (
                    <div className="pointer-events-none absolute top-1/2 rounded-md border border-border bg-background px-3 py-2 text-xs shadow-sm" style={{ left: `${(sx(lines[0].points[at]) / W) * 100}%`, transform: `translateX(${at > count / 2 ? 'calc(-100% - 10px)' : '10px'})` }}>
                        <p className="mb-1 text-muted-foreground">{Math.round(x(lines[0].points[at]))} {view === 'rate' ? 'parts per minute' : 'in a row'}</p>
                        {lines.map((l) => (
                            <p key={l.kind} className="flex items-center gap-2 tabular-nums">
                                <span className={`h-2 w-2 rounded-full ${l.swatch}`} />
                                {l.kind} {percent(l.points[at].picked)}
                            </p>
                        ))}
                    </div>
                )}
            </div>
            <p className="text-xs text-muted-foreground" style={{ paddingLeft: `${(box.l / W) * 100}%` }}>{axis}</p>
        </>
    );
}

export function BeltChart({ view }: { view: View }) {
    const { rows, x } = charts[view];
    const lines = series.map((s) => ({ ...s, points: rows.filter((r) => r.kind === s.kind) }));
    const percent = (v: number) => `${Math.round(v * 100)}%`;

    return (
        <figure>
            <p className="mb-2 text-sm font-medium">Parts picked before they leave the belt</p>
            <div className="hidden sm:block"><Plot view={view} frame="wide" /></div>
            <div className="sm:hidden"><Plot view={view} frame="narrow" /></div>
            <details className="mt-2 text-sm text-muted-foreground">
                <summary className="cursor-pointer">Show the numbers</summary>
                <table className="mt-2 w-full text-left tabular-nums">
                    <thead><tr><th className="py-1 pr-3 font-medium">{view === 'rate' ? 'parts per minute' : 'in a row'}</th>{lines.map((l) => <th key={l.kind} className="py-1 pr-3 font-medium">{l.kind}</th>)}</tr></thead>
                    <tbody>{lines[0].points.map((r, i) => <tr key={i} className="border-t border-border"><td className="py-1 pr-3">{Math.round(x(r))}</td>{lines.map((l) => <td key={l.kind} className="py-1 pr-3">{percent(l.points[i].picked)}</td>)}</tr>)}</tbody>
                </table>
            </details>
        </figure>
    );
}
