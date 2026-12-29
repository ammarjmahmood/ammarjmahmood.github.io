'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function LoopVideo({ name, alt }: { name: string; alt: string }) {
    const video = useRef<HTMLVideoElement>(null);
    const stopped = useRef(false);
    const [playing, setPlaying] = useState(false);

    useEffect(() => {
        const el = video.current;
        if (!el) return;
        stopped.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const watcher = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !stopped.current) el.play().catch(() => {});
            else el.pause();
        }, { threshold: 0.25 });
        watcher.observe(el);
        return () => watcher.disconnect();
    }, []);

    const toggle = () => {
        const el = video.current;
        if (!el) return;
        stopped.current = !el.paused;
        if (el.paused) el.play().catch(() => {});
        else el.pause();
    };

    return (
        <div className="relative overflow-hidden rounded-xl bg-[#e4e4e0]">
            <video
                ref={video}
                src={`/click/${name}.mp4`}
                poster={`/click/${name}.webp`}
                width={800}
                height={500}
                loop
                muted
                playsInline
                preload="metadata"
                aria-label={alt}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                className="block h-auto w-full"
            />
            <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white/70 text-neutral-900 backdrop-blur-sm transition-colors hover:bg-white">
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
        </div>
    );
}
