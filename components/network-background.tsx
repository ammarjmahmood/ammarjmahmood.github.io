'use client';

import { useEffect, useRef } from 'react';
import { useTheme } from 'next-themes';

interface Node {
    x: number;
    y: number;
    vx: number;
    vy: number;
}

export function NetworkBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { resolvedTheme } = useTheme();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dark = resolvedTheme !== 'light';
        const lineRgb = dark ? '255,255,255' : '20,20,20';
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const linkDistance = 150;

        let width = 0;
        let height = 0;
        let nodes: Node[] = [];
        let frame = 0;

        const resize = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            const count = Math.min(70, Math.round((width * height) / 16000));
            nodes = Array.from({ length: count }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.25,
                vy: (Math.random() - 0.5) * 0.25,
            }));
        };

        const draw = () => {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < linkDistance) {
                        ctx.strokeStyle = `rgba(${lineRgb},${(1 - dist / linkDistance) * 0.14})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
                ctx.fillStyle = `rgba(${lineRgb},0.3)`;
                ctx.beginPath();
                ctx.arc(a.x, a.y, 1.6, 0, Math.PI * 2);
                ctx.fill();
            }
        };

        const step = () => {
            for (const n of nodes) {
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < 0 || n.x > width) n.vx *= -1;
                if (n.y < 0 || n.y > height) n.vy *= -1;
            }
            draw();
            frame = requestAnimationFrame(step);
        };

        resize();
        if (reduceMotion) {
            draw();
        } else {
            frame = requestAnimationFrame(step);
        }
        window.addEventListener('resize', resize);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', resize);
        };
    }, [resolvedTheme]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10"
        />
    );
}
