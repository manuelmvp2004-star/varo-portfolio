'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useHomeIntro } from '../HomeIntroContext';
import {
    HOME_INTRO_STORAGE_KEY,
    HOME_INTRO_LOADING_ATTR,
    HOME_INTRO_PLAYED_ATTR,
    armHomeIntroDocument,
    clearHomeIntroDocumentState,
} from '../homeIntro.shared';
import styles from './IntroOverlay.module.scss';

export function IntroOverlay({ children }: { children: ReactNode }) {
    const { setPhase } = useHomeIntro();
    const prefersReducedMotion = usePrefersReducedMotion();
    const curtainRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const listeners = new AbortController();
        let hasPlayed = false;

        try {
            hasPlayed = sessionStorage.getItem(HOME_INTRO_STORAGE_KEY) === '1';
        } catch {
            // The curtain still works when storage is disabled.
        }

        function finish() {
            if (listeners.signal.aborted) return;
            listeners.abort();
            try {
                sessionStorage.setItem(HOME_INTRO_STORAGE_KEY, '1');
            } catch {
                // Storage is optional for the reveal.
            }
            clearHomeIntroDocumentState();
            setPhase('complete');
        }

        const root = document.documentElement;
        if (hasPlayed || prefersReducedMotion || root.hasAttribute('data-home-return')
            || root.getAttribute(HOME_INTRO_PLAYED_ATTR) === '1' || window.scrollY > 0) {
            finish();
            return;
        }

        setPhase('overlay');
        root.setAttribute(HOME_INTRO_LOADING_ATTR, '');
        armHomeIntroDocument(false);
        const timeout = setTimeout(finish, 1750);
        listeners.signal.addEventListener('abort', () => clearTimeout(timeout), { once: true });
        const photo = document.getElementById('inicio-foto');
        const ready = photo instanceof HTMLImageElement ? photo.decode() : Promise.resolve();
        void ready.then(() => {
            if (listeners.signal.aborted) return;
            if (!root.hasAttribute(HOME_INTRO_LOADING_ATTR)) return finish();
            clearTimeout(timeout);
            root.removeAttribute(HOME_INTRO_LOADING_ATTR);
            const curtain = curtainRef.current;
            const finalReveal = curtain?.parentElement?.querySelector('[data-home-intro-end]');
            const animations = [...(curtain?.getAnimations() ?? []), ...(finalReveal?.getAnimations() ?? [])];
            void Promise.allSettled(animations.map(animation => animation.finished)).then(finish);
        }, finish);

        const skipWithKeyboard = ({ key }: KeyboardEvent) => {
            if (key === 'Escape' || key === 'Tab') finish();
        };

        const { signal } = listeners;
        window.addEventListener('keydown', skipWithKeyboard, { signal });
        window.addEventListener('pointerdown', finish, { signal });
        window.addEventListener('wheel', finish, { signal, passive: true });

        return () => listeners.abort();
    }, [prefersReducedMotion, setPhase]);

    return <div ref={curtainRef} className={styles.curtain} aria-hidden="true">{children}</div>;
}
