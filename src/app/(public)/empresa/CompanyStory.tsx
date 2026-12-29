'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import { CurtainReveal } from '@/components/motion/CurtainReveal';
import { ScrollCurtain } from '@/components/motion/CurtainReveal/ScrollCurtain';
import styles from './CompanyStory.module.scss';

export function CompanyScene() {
    const scene = useRef<HTMLElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const copy = useRef<HTMLDivElement>(null);
    const [revealed, setRevealed] = useState(false);

    useLayoutEffect(() => {
        const node = scene.current;
        const viewport = stage.current;
        const text = copy.current;
        if (!node || !viewport || !text) return;
        const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 580px)');
        const timeline = CSS.supports('animation-timeline: view()');
        let distance = 0;
        let showing = false;
        const update = () => {
            if (!distance) return;
            const progress = Math.min(1, Math.max(0, -node.getBoundingClientRect().top / distance));
            // Older engines lack scroll timelines. Keep the same reversible camera path.
            if (!timeline) {
                const t = Math.min(1, progress / .81);
                const open = t * t * (3 - 2 * t);
                viewport.style.setProperty('--open', String(open));
                viewport.style.setProperty('--veil', String(Math.min(1, Math.max(0, (progress - .44) / .2))));
            }
            const visible = progress > .59;
            if (visible !== showing) {
                showing = visible;
                setRevealed(visible);
            }
        };
        const measure = () => {
            const active = motion.matches && text.offsetHeight <= viewport.clientHeight;
            node.toggleAttribute('data-scroll-scene', active);
            distance = active ? node.offsetHeight - viewport.offsetHeight : 0;
            update();
        };
        const sizes = new ResizeObserver(measure);
        sizes.observe(viewport);
        sizes.observe(text);
        motion.addEventListener('change', measure);
        window.addEventListener('scroll', update, { passive: true });
        measure();
        return () => {
            sizes.disconnect();
            motion.removeEventListener('change', measure);
            window.removeEventListener('scroll', update);
            node.removeAttribute('data-scroll-scene');
        };
    }, []);

    return (
        <section ref={scene} className={styles.scene} data-home-surface="dark" aria-labelledby="espacio-title">
            <div className={styles.stage} ref={stage}>
                <figure className={styles.frame}>
                    <ScrollCurtain media>
                        <Image src="/images/umbral-4k.webp" fill unoptimized
                            alt="Entrada al salón de Casa Umbral entre una pared mineral y listones de nogal" />
                    </ScrollCurtain>
                    <div className={styles.veil} aria-hidden="true" />
                    <figcaption><ScrollCurtain>Casa Umbral · Imagen conceptual</ScrollCurtain></figcaption>
                </figure>
                <div ref={copy} className={styles.sceneCopy} data-visible={revealed || undefined}>
                    <p className={styles.kicker}><CurtainReveal play={revealed}>El espacio</CurtainReveal></p>
                    <h2 id="espacio-title"><CurtainReveal play={revealed} delay={65}>Cada acabado tiene un porqué.</CurtainReveal></h2>
                    <p><CurtainReveal play={revealed} delay={150}>Antes de colocar el primer listón, decidimos dónde terminará el último. La distancia al marco de la puerta, la altura del rodapié y la luz que entra por la ventana cambian el resultado.</CurtainReveal></p>
                </div>
            </div>
        </section>
    );
}
