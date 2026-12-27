'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { RouteLink } from '@/components/motion/RouteLink';
import { useHomeIntro } from '@/components/motion/HomeIntroContext';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { isLegalPath } from '@/components/legal/legalPages';
import { cookieNoticeKey } from './storage';
import styles from './CookieNotice.module.scss';

let choice: 'acknowledged' | 'dismissed' | undefined;

export function CookieNotice() {
    const pathname = usePathname();
    const modal = useRef<HTMLDialogElement>(null);
    const title = useRef<HTMLHeadingElement>(null);
    const { isHomeRoute, phase, lightsReady } = useHomeIntro();
    const reduced = usePrefersReducedMotion();

    useEffect(() => {
        if (isLegalPath(pathname) || choice || (isHomeRoute && phase !== 'complete')) return;
        try {
            const saved = localStorage.getItem(cookieNoticeKey);
            if (saved === 'acknowledged' || saved === 'dismissed') return;
        } catch { /* The notice can still be dismissed for this visit. */ }

        const dialog = modal.current;
        if (!dialog || dialog.open) return;
        const show = () => {
            if (dialog.open || !dialog.isConnected) return;
            dialog.showModal();
            title.current?.focus({ preventScroll: true });
        };
        if (isHomeRoute && !reduced && !lightsReady) {
            // If the 3D wire is visible, wait for the renderer to finish the last bulb.
            const timer = window.setTimeout(() => {
                const wire = document.querySelector('[data-lights-webgl]');
                if (!wire || wire.getBoundingClientRect().bottom <= 0) show();
            }, 1700);
            return () => window.clearTimeout(timer);
        }
        const frame = requestAnimationFrame(show);
        return () => cancelAnimationFrame(frame);
    }, [pathname, isHomeRoute, phase, lightsReady, reduced]);

    function choose(value: NonNullable<typeof choice>) {
        choice = value;
        try { localStorage.setItem(cookieNoticeKey, value); } catch { /* Keep the decision in memory. */ }
        modal.current?.close();
    }

    return (
        <dialog ref={modal} className={styles.dialog} aria-labelledby="cookie-notice-title"
            aria-describedby="cookie-notice-description">
            <h2 ref={title} id="cookie-notice-title" tabIndex={-1}>Cookies y privacidad</h2>
            <p id="cookie-notice-description">Recordamos tus preferencias en este navegador. La web no usa cookies de publicidad ni de analítica.</p>
            <div className={styles.actions}>
                <RouteLink href="/politica-de-cookies" onNavigate={() => modal.current?.close()}>Leer la política</RouteLink>
                <button type="button" onClick={() => choose('dismissed')}>Seguir sin confirmar</button>
                <button type="button" onClick={() => choose('acknowledged')}>Entendido</button>
            </div>
        </dialog>
    );
}
