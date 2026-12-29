'use client';

import { useEffect } from 'react';
import styles from './CursorTrail.module.scss';

const reach = 190;
const lifetime = 325;
const radius = reach + 4;
type Point = { x: number; y: number; time: number };

export function CursorTrail() {
    useEffect(() => {
        const enabled = matchMedia('(hover: hover) and (pointer: fine) and (forced-colors: none) and (prefers-reduced-motion: no-preference)');
        const canvas = document.createElement('canvas');
        canvas.className = styles.trail;
        canvas.setAttribute('aria-hidden', 'true');
        // Only rasterise the small area around the pointer, even on a 4K monitor.
        const size = radius * 2;
        canvas.width = canvas.height = size * 2;
        canvas.style.width = canvas.style.height = size + 'px';
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const points: Point[] = [];
        let frame = 0;
        let darkCursor = true;

        function reset() {
            cancelAnimationFrame(frame);
            frame = 0;
            points.length = 0;
            canvas.remove();
        }

        const draw = () => {
            frame = 0;
            const now = performance.now();
            const head = points[0];
            if (now - head.time >= lifetime) {
                reset();
                return;
            }

            const left = head.x - radius;
            const top = head.y - radius;
            canvas.style.transform = `translate3d(${left}px, ${top}px, 0)`;
            ctx.setTransform(2, 0, 0, 2, -2 * left, -2 * top);
            ctx.clearRect(left, top, size, size);

            // Quadratic segments share their endpoints and tangents at each midpoint.
            let startX = head.x;
            let startY = head.y;
            let distance = 0;
            let alpha = 1 - (now - head.time) / lifetime;
            for (let i = 0; i < points.length - 1; i++) {
                const a = points[i];
                const b = points[i + 1];
                const endX = i === points.length - 2 ? b.x : (a.x + b.x) / 2;
                const endY = i === points.length - 2 ? b.y : (a.y + b.y) / 2;
                distance += Math.hypot(endX - startX, endY - startY);
                const fade = Math.max(0, 1 - Math.max(distance / reach, (now - b.time) / lifetime));
                ctx.beginPath();
                ctx.moveTo(startX, startY);
                ctx.quadraticCurveTo(a.x, a.y, endX, endY);
                // A hairline of the cursor colour keeps the inverse stroke visible on flat surfaces.
                for (const outline of [true, false]) {
                    const rgb = darkCursor === outline ? '0,0,0' : '255,255,255';
                    const gradient = ctx.createLinearGradient(startX, startY, endX, endY);
                    gradient.addColorStop(0, `rgba(${rgb},${alpha})`);
                    gradient.addColorStop(1, `rgba(${rgb},${fade})`);
                    ctx.strokeStyle = gradient;
                    ctx.lineWidth = outline ? .65 + alpha * 1.05 : .55;
                    ctx.stroke();
                }
                startX = endX;
                startY = endY;
                alpha = fade;
                if (fade === 0) {
                    points.length = i + 2;
                    break;
                }
            }

            frame = requestAnimationFrame(draw);
        };

        function move(event: PointerEvent) {
            if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
            // A fixed canvas inside a transformed dialog can enlarge its scroll area.
            if (event.target.closest('[data-no-cursor-trail]')) {
                if (frame) reset();
                return;
            }
            const style = getComputedStyle(event.target);
            if (!style.cursor.includes('varo-square-')) {
                if (frame) reset();
                return;
            }
            const host = event.target.closest('dialog[open]') ?? document.body;
            if (canvas.parentElement !== host) {
                reset();
                host.appendChild(canvas);
            }
            const x = event.clientX;
            const y = event.clientY;
            const previous = points[0];
            if (previous && Math.hypot(x - previous.x, y - previous.y) < 2) return;
            darkCursor = style.cursor.includes('square-black');
            points.unshift({ x, y, time: performance.now() });
            if (!frame) frame = requestAnimationFrame(draw);
        }

        function sync() {
            if (enabled.matches) window.addEventListener('pointermove', move, { passive: true, capture: true });
            else {
                window.removeEventListener('pointermove', move, true);
                reset();
            }
        }

        sync();
        enabled.addEventListener('change', sync);
        window.addEventListener('blur', reset);
        document.addEventListener('pointerleave', reset);
        return () => {
            window.removeEventListener('pointermove', move, true);
            enabled.removeEventListener('change', sync);
            window.removeEventListener('blur', reset);
            document.removeEventListener('pointerleave', reset);
            reset();
        };
    }, []);

    return null;
}
