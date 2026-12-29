'use client';

import { useEffect, useRef, useState } from 'react';

type State = { size: string; tool: string; apart: number; open: number };
type ViewerElement = HTMLElement & { set: (next: Partial<State>) => void };

const sizes = [
    { id: 'l', label: 'L, cobots' },
    { id: 'm', label: 'M, reBot' },
    { id: 's', label: 'S, SO arm' },
    { id: 'twin', label: 'Twin' },
];
const tools = [
    { id: 'gripper', label: 'gripper' },
    { id: 'suction', label: 'suction' },
    { id: 'screwdriver', label: 'screwdriver' },
];

export function ClickViewer({ start = 'l', only = false }: { start?: string; only?: boolean }) {
    const box = useRef<HTMLDivElement>(null);
    const element = useRef<ViewerElement | null>(null);
    const [state, setState] = useState<State>({ size: start, tool: 'gripper', apart: 0, open: 0 });
    const [status, setStatus] = useState<'waiting' | 'ready' | 'failed'>('waiting');
    const latest = useRef(state);
    latest.current = state;

    useEffect(() => {
        const host = box.current;
        if (!host) return;
        let made: ViewerElement | null = null;
        const ready = () => setStatus('ready');
        const failed = () => setStatus('failed');
        const watcher = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            watcher.disconnect();
            const probe = document.createElement('canvas');
            if (!probe.getContext('webgl2')) {
                failed();
                return;
            }
            if (!document.querySelector('script[data-click-viewer]')) {
                const script = document.createElement('script');
                script.type = 'module';
                script.src = '/click/viewer.js';
                script.dataset.clickViewer = '';
                script.onerror = failed;
                document.head.append(script);
            }
            customElements.whenDefined('click-viewer').then(() => {
                if (!host.isConnected || made) return;
                made = document.createElement('click-viewer') as ViewerElement;
                made.style.cssText = 'display:block;width:100%;height:100%';
                made.addEventListener('viewer-ready', ready);
                made.addEventListener('viewer-failed', failed);
                host.append(made);
                made.set(latest.current);
                element.current = made;
            });
        }, { rootMargin: '400px' });
        watcher.observe(host);
        return () => {
            watcher.disconnect();
            made?.remove();
            element.current = null;
        };
    }, []);

    const change = (next: Partial<State>) => {
        if (next.size && next.size !== state.size) setStatus('waiting');
        setState((s) => ({ ...s, ...next }));
        element.current?.set(next);
    };

    const pill = (on: boolean) => `rounded-full border px-3 py-1.5 transition-colors ${on ? 'border-foreground bg-foreground text-background' : 'border-foreground/20 hover:border-foreground/60'}`;
    const openLabel = { l: 'unlock and lift', m: 'unlock and lift', s: 'twist and lift', twin: 'turn the head' }[state.size];

    return (
        <div>
            {!only && (
                <div className="mb-3 flex flex-wrap gap-2 text-sm" role="group" aria-label="Version">
                    {sizes.map((s) => (
                        <button key={s.id} type="button" aria-pressed={state.size === s.id} onClick={() => change({ size: s.id, open: 0 })} className={pill(state.size === s.id)}>{s.label}</button>
                    ))}
                </div>
            )}
            <div ref={box} className="relative h-[26rem] w-full cursor-grab overflow-hidden rounded-xl bg-[#e4e4e0] active:cursor-grabbing md:h-[34rem]">
                {status !== 'ready' && (
                    <p className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-neutral-600">
                        {status === 'failed' ? 'The 3D view could not load here. The pictures and the STEP files show the same parts.' : 'Loading the 3D model'}
                    </p>
                )}
            </div>
            <div className="mt-4 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
                <label className="block">
                    <span className="mb-1 block text-muted-foreground">take it apart</span>
                    <input type="range" min={0} max={1} step={0.01} value={state.apart} onChange={(e) => change({ apart: Number(e.target.value) })} className="w-full accent-foreground" />
                </label>
                <label className="block">
                    <span className="mb-1 block text-muted-foreground">{openLabel}</span>
                    <input type="range" min={0} max={1} step={0.01} value={state.open} onChange={(e) => change({ open: Number(e.target.value) })} className="w-full accent-foreground" />
                </label>
            </div>
            {state.size !== 'twin' && (
                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm" role="group" aria-label="Tool">
                    <span className="mr-1 text-muted-foreground">tool</span>
                    {tools.map((t) => (
                        <button key={t.id} type="button" aria-pressed={state.tool === t.id} onClick={() => change({ tool: t.id })} className={pill(state.tool === t.id)}>{t.label}</button>
                    ))}
                </div>
            )}
            <p className="mt-3 text-sm text-muted-foreground">Drag to spin it.</p>
        </div>
    );
}
