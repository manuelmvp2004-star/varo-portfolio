'use client';

import { ArrowIcon } from '@/components/common/ArrowIcon';
import { useEffect, useRef, type CSSProperties } from 'react';
import Image from 'next/image';
import { ProjectTrigger } from './ProjectTrigger';
import styles from './ProjectRibbon.module.scss';

const projects = [
    { id: 'listones', src: '/images/interior-listones.webp', title: 'Revestimiento de listones' },
    { id: 'cocina', src: '/images/proyecto-cocina.webp', title: 'Reforma de cocina' },
    { id: 'bano', src: '/images/proyecto-bano.webp', title: 'Reforma de baño' },
] as const;
const photos = ['/images/proyecto-carpinteria.webp', ...projects.map(project => project.src)];
const panels = [...photos, ...photos];
const slicesPerPanel = 4;
const fullTurn = Math.PI * 2;
const panelAngle = fullTurn / 7;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeSine = (value: number) => .5 - Math.cos(Math.PI * value) / 2;
const introHold = 550;
const playDuration = 7700;
const ribbonStart = .015;
const ribbonDuration = .49;
const spinDegrees = 540;
const galleryStart = ribbonStart + ribbonDuration + .005;

function automaticProgress(elapsed: number) {
    const progress = clamp((elapsed - introHold) / playDuration);
    return progress * .76 + easeSine(progress) * .24;
}

function TitleLine({ text, offset }: { text: string; offset: number }) {
    return (
        <span className={styles.line} data-title-line aria-hidden="true">
            {[...text].map((letter, index) => (
                <span key={index} style={{ '--letter-delay': `${(index + offset) * 28}ms` } as CSSProperties}>{letter}</span>
            ))}
        </span>
    );
}

export function ProjectRibbon() {
    const sectionRef = useRef<HTMLElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const helixRef = useRef<HTMLDivElement>(null);
    const ribbonRef = useRef<HTMLDivElement>(null);
    const previewRef = useRef<HTMLOListElement>(null);

    useEffect(() => {
        const section = sectionRef.current;
        const stage = stageRef.current;
        const helix = helixRef.current;
        const ribbon = ribbonRef.current;
        const preview = previewRef.current;
        if (!section || !stage || !helix || !ribbon || !preview) return;

        const motionQuery = window.matchMedia('(min-height: 300px) and (prefers-reduced-motion: no-preference)');
        const touchScreen = window.matchMedia('(pointer: coarse)');
        const slices = Array.from(ribbon.querySelectorAll<HTMLElement>('[data-ribbon-face]'));
        const lines = Array.from(stage.querySelectorAll<HTMLElement>('[data-title-line]'));
        const title = stage.querySelector('h1')!;
        const subtitle = title.nextElementSibling as HTMLElement;
        const cards = Array.from(preview.children, element => ({
            element: element as HTMLElement,
            image: element.firstElementChild as HTMLElement,
            caption: element.lastElementChild as HTMLElement,
        }));
        let frame = 0;
        let travel = 1;
        let reach = 0;
        let depth = 0;
        let center = 0;
        let sectionTop = 0;
        let width = 0;
        let height = 0;
        let stacked = false;
        let elapsed = 0;
        let lastFrame = 0;
        let current = window.location.hash === '#proyectos' ? 1 : 0;
        let lastProgress = -1;
        let visible = true;
        let manual = false;
        let lastScrollY = window.scrollY;

        const fromScroll = () => clamp((window.scrollY - sectionTop) / travel);
        const draw = (progress: number) => {
            if (Math.abs(progress - lastProgress) < .00004 && progress !== 0 && progress !== 1) return;
            if (progress === lastProgress) return;
            lastProgress = progress;

            const split = clamp((progress - .07) / .38);
            const shift = (easeSine(split) * width).toFixed(2);
            const titleOpacity = String(1 - clamp((split - .48) / .52));
            title.style.opacity = titleOpacity;
            subtitle.style.opacity = titleOpacity;
            lines[0].style.transform = `translate3d(${shift}px, 0, 0)`;
            lines[1].style.transform = `translate3d(-${shift}px, 0, 0)`;

            const ribbonProgress = clamp((progress - ribbonStart) / ribbonDuration);
            const rise = .72 * ribbonProgress + .28 * easeSine(ribbonProgress);
            const exit = easeSine(clamp((ribbonProgress - .68) / .32)) * reach * .2;
            helix.style.visibility = ribbonProgress > 0 && ribbonProgress < 1 ? 'visible' : 'hidden';
            helix.style.transform = `translate3d(-2vw, ${(reach * (1 - 2 * rise) - exit).toFixed(2)}px, ${depth}px) rotateZ(-17deg) rotateX(-9deg)`;
            ribbon.style.transform = `translateY(${center}px) rotateY(${(-145 + ribbonProgress * spinDegrees).toFixed(2)}deg)`;

            for (const [index, { element, image, caption }] of cards.entries()) {
                const entry = clamp((progress - galleryStart - index * .076) / .152);
                const remaining = (1 - entry) ** 3;
                const side = index - 1;
                const x = side * width * (stacked ? .9 : .46) * remaining;
                const y = height * (side === 0 ? -.78 : .74) * remaining;
                const cardDepth = (stacked ? 120 : 260) * remaining;
                element.style.opacity = String(Math.min(1, entry * 4));
                element.style.visibility = entry === 0 ? 'hidden' : 'visible';
                element.style.transform = entry === 1 ? 'none' :
                    `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${cardDepth.toFixed(2)}px) rotateX(${(16 * remaining).toFixed(2)}deg)`;
                image.style.filter = entry === 1 || touchScreen.matches ? '' : `blur(${(8 * (1 - entry) ** 1.35).toFixed(2)}px)`;
                caption.style.opacity = String(clamp((entry - .72) / .28));
            }
        };

        const scheduleDraw = () => {
            if (!frame && (manual || current < 1) && visible && !document.hidden && motionQuery.matches) {
                lastFrame = performance.now();
                frame = requestAnimationFrame(tick);
            }
        };

        function tick(now: number) {
            frame = 0;
            if (!visible || document.hidden || !motionQuery.matches) return;
            if (document.querySelector('dialog[open]')) return;
            // A native swipe, focus jump or scrollbar move can land before
            // the scroll event. Never overwrite it with an automatic frame.
            if (window.scrollY !== lastScrollY) manual = true;
            const delta = Math.min(64, Math.max(0, now - lastFrame));
            lastFrame = now;
            if (!manual) elapsed += delta;
            const target = manual ? fromScroll() : automaticProgress(elapsed);
            current += (target - current) * (1 - Math.exp(-delta / (manual ? 110 : 40)));
            if (Math.abs(target - current) < .00008) current = target;
            // Keep the native scroll position on the same frame as the touch intro.
            // Safari can then take over in either direction without rewinding on a tap.
            if (touchScreen.matches && !manual) {
                window.scrollTo({ top: sectionTop + current * travel, behavior: 'instant' });
                lastScrollY = window.scrollY;
            }
            draw(current);
            if (manual ? current !== target : current < 1) frame = requestAnimationFrame(tick);
        }

        const onScroll = () => {
            if (window.scrollY === lastScrollY) return;
            lastScrollY = window.scrollY;
            manual = true;
            scheduleDraw();
        };

        const onTouchMove = () => {
            if (motionQuery.matches && touchScreen.matches) manual = true;
        };

        const layout = () => {
            const active = motionQuery.matches;
            section.toggleAttribute('data-ribbon-motion', active);
            if (!active) {
                for (const element of [...lines, title, subtitle, ...cards.flatMap(card => Object.values(card))]) {
                    element.removeAttribute('style');
                }
                return;
            }

            // The paired, slightly overlapping faces follow the Helix Ribbon Hero geometry.
            width = stage.clientWidth;
            height = stage.clientHeight;
            stacked = getComputedStyle(preview).gridTemplateColumns.split(' ').length === 1;
            const unit = Math.min(width, height * 1.6);
            const panelWidth = unit * (width < 640 ? .57 : .39);
            const panelHeight = panelWidth / 1.5;
            const radius = panelWidth / panelAngle;
            const pitch = panelHeight * 1.34;
            const sliceAngle = panelAngle / slicesPerPanel;
            const sliceWidth = 2 * radius * Math.sin(sliceAngle / 2);
            const sliceRise = (pitch * sliceAngle) / fullTurn;
            const skew = -Math.atan2(sliceRise, sliceWidth) * 180 / Math.PI;
            const span = (pitch * (panels.length - 1) * panelAngle) / fullTurn;

            section.style.setProperty('--ribbon-perspective', `${Math.max(unit, height * .44) * 1.15}px`);
            depth = -radius * .65;
            center = span / 2;
            sectionTop = section.getBoundingClientRect().top + window.scrollY;
            travel = Math.max(1, section.offsetHeight - height);
            reach = height / 2 + span * .56 + panelHeight * 1.35;

            for (const [index, face] of slices.entries()) {
                const back = index % 2 === 1;
                const strip = Math.floor(index / 2);
                const slice = strip % slicesPerPanel;
                const angle = (strip + .5) * sliceAngle;
                const stripY = -(pitch * angle) / fullTurn - panelHeight / 2 + sliceRise / 2;
                face.style.width = `${sliceWidth + 2}px`;
                face.style.height = `${panelHeight}px`;
                face.style.backgroundSize = `${sliceWidth * slicesPerPanel}px ${panelHeight}px`;
                face.style.backgroundPositionX = `${1 - (back ? slicesPerPanel - 1 - slice : slice) * sliceWidth}px`;
                face.style.transform = [
                    `rotateY(${angle * 180 / Math.PI}deg)`,
                    `translate3d(${-sliceWidth / 2 - 1}px, ${stripY}px, ${radius}px)`,
                    `skewY(${skew}deg)`,
                    back ? `translateX(${sliceWidth + 2}px) rotateY(180deg)` : '',
                ].join(' ');
            }

            lastProgress = -1;
            draw(current);
            scheduleDraw();
        };

        const visibility = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) scheduleDraw();
        });
        visibility.observe(section);
        const observer = new ResizeObserver(layout);
        observer.observe(stage);
        motionQuery.addEventListener('change', layout);
        document.addEventListener('visibilitychange', scheduleDraw);
        document.addEventListener('close', scheduleDraw, true);
        window.addEventListener('scroll', onScroll, { passive: true });
        section.addEventListener('touchmove', onTouchMove, { passive: true });
        layout();
        return () => {
            observer.disconnect();
            visibility.disconnect();
            motionQuery.removeEventListener('change', layout);
            document.removeEventListener('visibilitychange', scheduleDraw);
            document.removeEventListener('close', scheduleDraw, true);
            window.removeEventListener('scroll', onScroll);
            section.removeEventListener('touchmove', onTouchMove);
            cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <section ref={sectionRef} className={styles.story} data-home-surface="dark" aria-labelledby="titulo-proyectos">
            <div ref={stageRef} className={styles.stage}>
                <div className={styles.title}>
                    <h1 id="titulo-proyectos" aria-label="Nuestros proyectos">
                        <TitleLine text="Nuestros" offset={0} />
                        <TitleLine text="proyectos" offset={8} />
                    </h1>
                    <p>Reformas y mantenimiento en Lucena y Córdoba.</p>
                </div>

                <div className={styles.viewport} aria-hidden="true">
                    <div ref={helixRef} className={styles.helix}>
                        <div ref={ribbonRef} className={styles.ribbon}>
                            {panels.map((src, index) => (
                                <span key={index} className={styles.panel} style={{ backgroundImage: `url("${src}")` }}>
                                    {Array.from({ length: slicesPerPanel * 2 }, (_, face) => (
                                        <span key={face} className={styles.face} data-ribbon-face />
                                    ))}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                <ol ref={previewRef} className={styles.preview} aria-label="Proyectos ilustrativos">
                    {projects.map((project, index) => (
                        <li key={project.src} className={styles.card}>
                            <div className={styles.cardImage}>
                                <Image src={project.src} alt="" fill unoptimized sizes="(max-width: 640px) 140px, 29vw" />
                            </div>
                            <ProjectTrigger id={project.id} title={project.title} />
                            <div className={styles.cardCopy}>
                                <span>Proyecto {index + 1}</span>
                                <p>{project.title}</p>
                            </div>
                        </li>
                    ))}
                </ol>

                <div className={styles.stageFooter}>
                    <p className={styles.credit}>Imágenes conceptuales</p>
                    <a href="#proyectos">Ver trabajos <span aria-hidden="true"><ArrowIcon down /></span></a>
                </div>
            </div>
        </section>
    );
}
