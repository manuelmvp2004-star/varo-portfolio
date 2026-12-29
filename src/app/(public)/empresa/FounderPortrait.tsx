'use client';

import { ArrowIcon } from '@/components/common/ArrowIcon';
import Image from 'next/image';
import { useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { ScrollCurtain } from '@/components/motion/CurtainReveal/ScrollCurtain';
import styles from './Empresa.module.scss';

const mobileRadius = 265;
const desktopRadius = 370;
const degrees = Math.PI / 180;
const turnDuration = 46_000;

export function ServicesJump() {
    const reduced = usePrefersReducedMotion();

    function jump(event: MouseEvent<HTMLAnchorElement>) {
        if (reduced || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        const target = document.getElementById('que-hacemos');
        if (!target) return;
        event.preventDefault();
        window.history.pushState(null, '', '#que-hacemos');
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: 'smooth' });
    }

    return <a className={styles.jump} href="#que-hacemos" onClick={jump}>Conoce los servicios <span aria-hidden="true"><ArrowIcon down /></span></a>;
}

type Panel = {
    angle: number;
    arc: number;
    y: number;
    height: number;
    title?: string;
    detail?: string;
    image?: string;
    tone?: 'sage' | 'stone' | 'sand';
};

const panels: Panel[] = [
    { angle: -43, arc: 38, y: -82, height: 65, title: 'Pintura', detail: 'Color y acabados', tone: 'stone' },
    { angle: 19, arc: 37, y: 58, height: 64, title: 'Electricidad', detail: 'Instalaciones e iluminación', tone: 'sand' },
    { angle: 65, arc: 37, y: -40, height: 66, title: 'Pladur', detail: 'Tabiques y techos', tone: 'sage' },
    { angle: -27, arc: 39, y: 28, height: 73, image: '/images/detalle-listones.webp' },
    { angle: 70, arc: 31, y: 71, height: 67, image: '/images/detalle-cocina.webp' },
    { angle: -92, arc: 32, y: -22, height: 72, image: '/images/detalle-bano.webp' },
    { angle: -132, arc: 38, y: 50, height: 65, title: 'Aislamiento', detail: 'Confort y acabados', tone: 'stone' },
    { angle: 131, arc: 40, y: -45, height: 65, title: 'Reformas', detail: 'De principio a fin', tone: 'sand' },
    { angle: 164, arc: 31, y: 49, height: 65, image: '/images/detalle-carpinteria.webp' },
];

function PanelContent({ panel }: { panel: Panel }) {
    if (!panel.title) return null;
    return <><i aria-hidden="true" /><span><b>{panel.title}</b><small>{panel.detail}</small></span></>;
}

const unit = (value: number) => `${value / 10}cqw`;

// The supplied OrbitHero curves each card by placing thin, offset slices on the ring.
function OrbitPanel({ panel }: { panel: Panel }) {
    const { angle, arc, y, height, image, tone } = panel;
    const slices = Math.ceil(arc / 3.4);
    const desktopArc = arc * mobileRadius / desktopRadius;
    const step = desktopArc / slices;
    const width = desktopRadius * desktopArc * degrees;
    const sliceWidth = width / slices;
    const chord = 2 * desktopRadius * Math.sin(step * degrees / 2) + 1.15;
    const distance = desktopRadius * Math.cos(step * degrees / 2);
    return Array.from({ length: slices }, (_, i) => {
        const rotation = angle - desktopArc / 2 + step * (i + .5);
        const geometry = {
            width: unit(chord),
            height: unit(height),
            left: unit(-chord / 2),
            top: unit(y - height / 2),
            transform: `rotateY(${rotation}deg) translateZ(${unit(distance)})`,
        };
        return (
            <span className={styles.orbitSlice} style={geometry} key={i}>
                <span className={styles.panelFace} data-tone={tone} data-image={image ? '' : undefined}
                    style={{ width: unit(width), left: unit(-i * sliceWidth - (chord - sliceWidth) / 2),
                        '--orbit-photo': image ? `url(${image})` : undefined } as CSSProperties}>
                    <PanelContent panel={panel} />
                </span>
            </span>
        );
    });
}

function MobileOrbitPanel({ panel }: { panel: Panel }) {
    const width = Math.max(105, mobileRadius * panel.arc * degrees);
    const geometry = {
        width: unit(width),
        height: unit(panel.height * 1.15),
        '--panel-angle': panel.angle + 'deg',
        '--panel-offset': unit(panel.y),
        '--orbit-photo': panel.image ? 'url(' + panel.image + ')' : undefined,
    } as CSSProperties;

    return (
        <span className={styles.mobilePanel} style={geometry} aria-hidden="true">
            <span className={styles.panelFace} data-tone={panel.tone} data-image={panel.image ? '' : undefined}>
                <PanelContent panel={panel} />
            </span>
        </span>
    );
}

export function FounderPortrait() {
    const figure = useRef<HTMLElement>(null);
    const ring = useRef<HTMLDivElement>(null);
    const reduced = usePrefersReducedMotion();

    useEffect(() => {
        const node = figure.current;
        const spin = ring.current;
        if (!node || !spin || reduced) return;
        const compact = window.matchMedia('(max-width: 760px)');
        const desktopRing = spin.querySelector<HTMLElement>('[data-desktop-ring]');
        let frame = 0;
        let previous = 0;
        let rotation = 0;
        let scrollTurn = 0;

        let progress = 0;
        const measure = () => {
            progress = Math.max(0, Math.min(1, -node.getBoundingClientRect().top / Math.max(node.offsetHeight, 1)));
        };
        function update(now: number) {
            if (!node || !spin) return;
            if (previous) {
                const duration = compact.matches ? 32_000 : turnDuration;
                rotation = (rotation + Math.min(50, now - previous) / duration * 360) % 360;
            }
            previous = now;
            scrollTurn += (progress * 54 - scrollTurn) * .065;
            const angle = (rotation + scrollTurn) + 'deg';
            if (compact.matches) spin.style.setProperty('--orbit-turn', angle);
            else if (desktopRing) desktopRing.style.transform = 'rotateY(' + angle + ')';
            frame = requestAnimationFrame(update);
        }

        const observer = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            previous = 0;
            if (entry.isIntersecting) {
                measure();
                window.addEventListener('scroll', measure, { passive: true });
                frame = requestAnimationFrame(update);
            } else window.removeEventListener('scroll', measure);
        });
        observer.observe(node);
        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', measure);
            cancelAnimationFrame(frame);
            spin.style.removeProperty('--orbit-turn');
            desktopRing?.style.removeProperty('transform');
        };
    }, [reduced]);

    return (
        <figure className={styles.figure} ref={figure}>
            <ScrollCurtain block media delay={230} className={styles.world}>
                <div className={styles.orbitScene} ref={ring}>
                    <Image className={styles.portrait} src="/images/jose-varo-retrato.webp" width={1000} height={1094}
                        unoptimized
                        alt="Retrato en blanco y negro de José Varo Pérez" preload />
                    <div className={styles.ringPosition} aria-hidden="true">
                        <div className={styles.orbit} data-desktop-ring>
                            {panels.map(panel => <OrbitPanel panel={panel} key={panel.angle} />)}
                        </div>
                    </div>
                    {panels.map(panel => <MobileOrbitPanel panel={panel} key={panel.angle} />)}
                </div>
            </ScrollCurtain>
        </figure>
    );
}
