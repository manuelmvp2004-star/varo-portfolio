'use client';

import { useEffect, useRef } from 'react';
import land from './land-points.json';
import styles from './LocationField.module.scss';

const radians = Math.PI / 180;
const lucena = { latitude: 37.409, longitude: -4.486 };
type GlobeMarker = { label: string; latitude: number; longitude: number };
const emptyMarkers: readonly GlobeMarker[] = [];
const globeColors = {
    light: {
        light: '#f5f4f1', shade: '#dedcd8', edge: '#b5b2ab', land: '#555451',
        route: '#674831', pin: '#67401e', label: '#181818', labelFill: '#ffffff', labelEdge: '#a6a09a',
    },
    dark: {
        light: '#383838', shade: '#1d1d1d', edge: '#565554', land: '#dedbd6',
        route: '#e5c4a5', pin: '#ffdeb5', label: '#ffffff', labelFill: '#181818', labelEdge: '#898580',
    },
};

function vector(latitude: number, longitude: number) {
    const lat = latitude * radians;
    const lon = longitude * radians;
    return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

// Natural Earth 1:110m land polygons, sampled to a lightweight dot grid.
const landPoints = land.flatMap((latitude, index) => index % 2 ? [] : [vector(latitude / 10, land[index + 1] / 10)]);
const origin = vector(lucena.latitude, lucena.longitude);
const meridians = Array.from({ length: 12 }, (_, line) =>
    Array.from({ length: 37 }, (_, i) => vector(i * 5 - 90, line * 30)));
const parallels = [-60, -30, 0, 30, 60].map(lat =>
    Array.from({ length: 73 }, (_, i) => vector(lat, i * 5)));
const globeGrid = [...meridians, ...parallels];

function drawSatellite(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, time: number,
    colors: typeof globeColors.light) {
    const tilt = -.39;
    ctx.strokeStyle = colors.edge;
    ctx.lineWidth = .85;
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius * 1.33, radius * .53, tilt, 0, Math.PI * 2);
    ctx.stroke();

    const angle = time * .43 + .82;
    const ix = Math.cos(angle) * radius * 1.33;
    const iy = Math.sin(angle) * radius * .53;
    const x = ix * Math.cos(tilt) - iy * Math.sin(tilt);
    const y = ix * Math.sin(tilt) + iy * Math.cos(tilt);
    if (iy < 0 && Math.hypot(x, y) < radius) return;
    ctx.save();
    ctx.translate(cx + x, cy + y);
    ctx.rotate(tilt + Math.atan2(Math.cos(angle) * .53, -Math.sin(angle) * 1.33));
    ctx.fillStyle = colors.labelFill;
    ctx.strokeStyle = colors.label;
    ctx.lineWidth = 1;
    ctx.fillRect(-3, -3, 6, 6);
    ctx.strokeRect(-3, -3, 6, 6);
    ctx.strokeRect(-11, -2, 6, 4);
    ctx.strokeRect(5, -2, 6, 4);
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(-3, 0);
    ctx.moveTo(3, 0);
    ctx.lineTo(5, 0);
    ctx.stroke();
    ctx.restore();
}

interface LocationGlobeProps {
    latitude?: number;
    longitude?: number;
    markers?: readonly GlobeMarker[];
    className?: string;
    orbital?: boolean;
}

export function LocationGlobe({ latitude, longitude, markers = emptyMarkers, className, orbital = false }: LocationGlobeProps) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const placed = latitude !== undefined && longitude !== undefined;
        const autoTurn = !placed || markers.length > 0;
        const destination = placed ? vector(latitude, longitude) : origin;
        const coveragePoints = markers.map(marker => ({ label: marker.label, point: vector(marker.latitude, marker.longitude) }));
        const target = (((longitude ?? lucena.longitude) + lucena.longitude) / 2 + 11) * radians;
        const tilt = ((latitude ?? lucena.latitude) + lucena.latitude) / 2 * radians * .80;
        const latCos = Math.cos(tilt);
        const latSin = Math.sin(tilt);
        const separation = Math.acos(Math.max(-1, Math.min(1, origin.reduce((sum, axis, index) => sum + axis * destination[index], 0))));
        const route = separation < .012 ? [] : Array.from({ length: 28 }, (_, index) => {
            const fraction = index / 27;
            const scale = (1 + Math.sin(Math.PI * fraction) * .17) / Math.sin(separation);
            return origin.map((axis, i) => scale * (axis * Math.sin(separation * (1 - fraction)) + destination[i] * Math.sin(separation * fraction)));
        });
        let frame = 0;
        let start = 0;
        let drag = 0;
        let visible = true;
        let labelWidths: number[] = [];
        let previousFont = '';
        let touchX: number | undefined;
        const theme = () => document.documentElement.dataset.varoTheme === 'dark' ? globeColors.dark : globeColors.light;
        let colors = theme();

        const draw = (timestamp: number) => {
            frame = 0;
            if (!start) start = timestamp;
            const time = reduced ? 0 : (timestamp - start) / 1000;
            const openingTurn = !reduced && coveragePoints.length && !placed ? Math.max(0, 1 - time / 1.15) ** 3 * -.62 : 0;
            const drift = autoTurn ? Math.sin(time / 5.5) * (placed ? .12 : .29) : 0;
            const yaw = target + drag + openingTurn + drift;
            const cos = Math.cos(yaw);
            const sin = Math.sin(yaw);
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
                canvas.width = Math.round(width * dpr);
                canvas.height = Math.round(height * dpr);
            }
            const radius = Math.min(width, height) * (orbital ? .365 : .445);
            const cx = orbital ? Math.max(width * .43, radius * 1.27 + 5) : width * .5;
            const cy = height / 2;
            const project = ([x, y, z]: number[]) => {
                const depth = z * cos + x * sin;
                return [cx + (x * cos - z * sin) * radius, cy - (y * latCos - depth * latSin) * radius, y * latSin + depth * latCos];
            };
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, width, height);
            const fill = ctx.createRadialGradient(cx - radius * .32, cy - radius * .38, 0, cx, cy, radius * 1.05);
            fill.addColorStop(0, colors.light);
            fill.addColorStop(1, colors.shade);
            ctx.fillStyle = fill;
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = colors.edge;
            ctx.lineWidth = 1;
            ctx.stroke();
            if (orbital) {
                ctx.strokeStyle = colors.edge;
                ctx.globalAlpha = .5;
                ctx.lineWidth = .6;
                ctx.beginPath();
                for (const curve of globeGrid) {
                    let connected = false;
                    for (const point of curve) {
                        const [x, y, depth] = project(point);
                        if (depth <= 0) { connected = false; continue; }
                        if (connected) ctx.lineTo(x, y);
                        else ctx.moveTo(x, y);
                        connected = true;
                    }
                }
                ctx.stroke();
                ctx.globalAlpha = 1;
            }
            ctx.fillStyle = colors.land;
            for (const point of landPoints) {
                const [x, y, z] = project(point);
                if (z <= 0) continue;
                ctx.globalAlpha = .11 + z * .64;
                const dot = Math.max(.65, radius * (orbital ? .009 : .014));
                ctx.fillRect(x, y, dot, dot);
            }
            ctx.globalAlpha = 1;
            ctx.strokeStyle = colors.route;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            let drawing = false;
            for (const point of route) {
                const [x, y, depth] = project(point);
                if (depth <= 0) { drawing = false; continue; }
                if (drawing) ctx.lineTo(x, y);
                else ctx.moveTo(x, y);
                drawing = true;
            }
            ctx.stroke();
            if (orbital) drawSatellite(ctx, cx, cy, radius, time, colors);
            const [x, y, depth] = project(destination);
            if (depth > 0 && (placed || !coveragePoints.length)) {
                ctx.fillStyle = colors.pin;
                ctx.shadowColor = colors.route;
                ctx.shadowBlur = 9;
                ctx.beginPath();
                ctx.arc(x, y, 3.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            }
            if (coveragePoints.length) {
                const compact = width < 380;
                const labelHeight = compact ? 27 : 32;
                const font = orbital ? `650 ${compact ? 11 : 14}px ui-monospace, monospace` : `650 ${compact ? 12 : 15}px system-ui, sans-serif`;
                ctx.font = font;
                ctx.textBaseline = 'middle';
                if (font !== previousFont) {
                    labelWidths = coveragePoints.map(({ label }) => Math.ceil(ctx.measureText(orbital ? label.toUpperCase() : label).width) + (orbital ? 4 : 32));
                    previousFont = font;
                }
                const labelX = Math.min(cx + radius * (orbital ? .70 : .36), width - Math.max(...labelWidths) - 9);
                const labelGap = orbital ? Math.max(25, radius * .42) : Math.max(labelHeight + 8, radius * .205);
                const marks = coveragePoints.map(({ label, point }, index) => ({
                    label, pin: project(point), boxWidth: labelWidths[index],
                    y: cy + (index - (coveragePoints.length - 1) / 2) * labelGap,
                })).filter(({ pin }) => pin[2] > 0);

                for (const { pin: [pinX, pinY], y, boxWidth } of marks) {
                    const edgeX = !orbital && pinX > labelX + boxWidth / 2 ? labelX + boxWidth : labelX;
                    const elbow = edgeX + (edgeX === labelX ? -12 : 12);
                    ctx.strokeStyle = orbital ? colors.label : colors.route;
                    ctx.lineWidth = orbital ? 1 : 1.5;
                    ctx.beginPath();
                    ctx.moveTo(pinX, pinY);
                    ctx.lineTo(elbow, orbital ? y + 7 : y);
                    ctx.lineTo(orbital ? edgeX + boxWidth : edgeX, orbital ? y + 7 : y);
                    ctx.stroke();
                    ctx.fillStyle = colors.pin;
                    ctx.strokeStyle = colors.labelFill;
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.arc(pinX, pinY, 4, 0, Math.PI * 2);
                    if (orbital) ctx.strokeStyle = colors.label;
                    else ctx.fill();
                    ctx.stroke();
                }

                for (const { label, y, boxWidth } of marks) {
                    if (orbital) {
                        ctx.strokeStyle = colors.labelFill;
                        ctx.lineWidth = 3.5;
                        ctx.strokeText(label.toUpperCase(), labelX, y - 2);
                        ctx.fillStyle = colors.label;
                        ctx.fillText(label.toUpperCase(), labelX, y - 2);
                        continue;
                    }
                    ctx.beginPath();
                    ctx.roundRect(labelX, y - labelHeight / 2, boxWidth, labelHeight, 7);
                    ctx.fillStyle = colors.labelFill;
                    ctx.fill();
                    ctx.strokeStyle = colors.labelEdge;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                    ctx.fillStyle = colors.pin;
                    ctx.beginPath();
                    ctx.arc(labelX + 11, y, 2.5, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = colors.label;
                    ctx.fillText(label, labelX + 20, y);
                }
            }
            if (!reduced && visible && autoTurn) frame = requestAnimationFrame(draw);
        };
        const redraw = () => { if (!frame) frame = requestAnimationFrame(draw); };
        const startDrag = (event: PointerEvent) => {
            if (!event.isPrimary) return;
            touchX = event.clientX;
            canvas.setPointerCapture(event.pointerId);
        };
        const move = (event: PointerEvent) => {
            if (touchX === undefined) return;
            drag += (touchX - event.clientX) * .011;
            touchX = event.clientX;
            redraw();
        };
        const stopDrag = () => { touchX = undefined; };
        const observer = new ResizeObserver(redraw);
        observer.observe(canvas);
        const visibility = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) redraw();
        });
        visibility.observe(canvas);
        const themeWatcher = new MutationObserver(() => { colors = theme(); redraw(); });
        themeWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-varo-theme'] });
        canvas.addEventListener('pointerdown', startDrag);
        canvas.addEventListener('pointermove', move);
        canvas.addEventListener('lostpointercapture', stopDrag);
        draw(performance.now());
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            visibility.disconnect();
            themeWatcher.disconnect();
            canvas.removeEventListener('pointerdown', startDrag);
            canvas.removeEventListener('pointermove', move);
            canvas.removeEventListener('lostpointercapture', stopDrag);
        };
    }, [latitude, longitude, markers, orbital]);

    return <canvas ref={ref} className={className ?? styles.globe} data-orbital-globe={orbital || undefined} aria-hidden="true" />;
}
