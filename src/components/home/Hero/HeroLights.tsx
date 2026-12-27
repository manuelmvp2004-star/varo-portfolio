'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { useHomeIntro } from '@/components/motion/HomeIntroContext';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import styles from './HeroLights.module.scss';

const StringLights = dynamic(() => import('./ReactBitsStringLights'), { ssr: false });

const wideBulbCount = 19;
const warmLights = ['#ffc17c'];
const compactQuery = '(max-width: 640px)';

function subscribeCompact(onChange: () => void) {
    const query = window.matchMedia(compactQuery);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
}

function isCompact() {
    return window.matchMedia(compactQuery).matches;
}

function StaticLights() {
    return (
        <div className={styles.fallback}>
            <svg className={styles.cable} viewBox="0 0 1000 100" preserveAspectRatio="none" focusable="false">
                <path d="M0 5 Q500 105 1000 5" />
                <path d="M0 5 Q500 105 1000 5" />
            </svg>
            {Array.from({ length: wideBulbCount }, (_, index) => {
                const position = (index + 1) / (wideBulbCount + 1);
                // Match the quadratic curve of the cable.
                const drop = 5 + 200 * position * (1 - position);
                return (
                    <span
                        key={index}
                        className={styles.bulb}
                        style={{
                            '--bulb-x': `${position * 100}%`,
                            '--bulb-y': `${drop}%`,
                            '--bulb-angle': `${(position - .5) * 28}deg`,
                            '--bulb-delay': `${index * 12}ms`,
                        } as CSSProperties}
                    >
                        <span className={styles.socket} />
                        <span className={styles.glass}>
                            <span className={styles.filament} />
                        </span>
                    </span>
                );
            })}
        </div>
    );
}

export function HeroLights() {
    const { phase, lightsReady, setLightsReady } = useHomeIntro();
    const reduceMotion = usePrefersReducedMotion();
    const compact = useSyncExternalStore(subscribeCompact, isCompact, () => false);
    const [introStarted, setIntroStarted] = useState(false);
    const [visit, setVisit] = useState(0);

    useEffect(() => {
        const replayOnRestore = (event: PageTransitionEvent) => {
            if (!event.persisted) return;
            setVisit(previous => previous + 1);
        };
        window.addEventListener('pageshow', replayOnRestore);
        return () => window.removeEventListener('pageshow', replayOnRestore);
    }, []);

    return (
        <div
            key={visit}
            className={styles.lights}
            data-home-lights
            data-home-lights-ready={lightsReady || reduceMotion || undefined}
            aria-hidden="true"
            onAnimationStart={event => {
                if (event.target === event.currentTarget) setIntroStarted(true);
            }}
        >
            <StaticLights />
            {!reduceMotion && (
                <StringLights
                    className={styles.interactive}
                    play={introStarted || phase === 'complete'}
                    intro
                    onIntroComplete={() => setLightsReady(true)}
                    colors={warmLights}
                    count={compact ? 10 : wideBulbCount}
                    bulbSize={compact ? 10 : 17}
                    sag={compact ? .075 : .015}
                    slack={.002}
                    depth={.035}
                    swing={.62}
                    brightness={1.2}
                    glow={1.05}
                    twinkle={false}
                    wireColor="#4a3322"
                />
            )}
        </div>
    );
}
