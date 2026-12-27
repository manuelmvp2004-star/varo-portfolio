'use client';

import dynamic from 'next/dynamic';
import { useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import styles from './Footer.module.scss';

// Tech Text by React Bits (David Haz). See public/notices/react-bits.txt.
const TechText = dynamic(() => import('./TechText/TechText'), { ssr: false });

export function FooterWordmark() {
    const word = useRef<HTMLDivElement>(null);
    const copyright = useRef<HTMLElement>(null);
    const reducedMotion = usePrefersReducedMotion();

    return (
        <div className={styles.logotype} role="img" aria-label="Varo">
            <div className={styles.letters} ref={word} aria-hidden="true">
                <span className={styles.staticWord}>Varo</span>
            </div>
            <sup className={styles.copyright} ref={copyright} aria-hidden="true">
                <span className={styles.staticWord}>©</span>
            </sup>
            {!reducedMotion && (
                <div className={styles.effect} aria-hidden="true">
                    <TechText
                        text="Varo"
                        fontWeight={600}
                        fontSize={150}
                        reveal="letter"
                        dashLength={4}
                        dashGap={2}
                        specks={15}
                        intro="none"
                        introDuration={2}
                        clickKick
                        guides={false}
                        sweep={false}
                        align="left"
                        anchorRef={word}
                        copyrightRef={copyright}
                        style={{ color: 'var(--footer-paper)' }}
                    />
                </div>
            )}
        </div>
    );
}
