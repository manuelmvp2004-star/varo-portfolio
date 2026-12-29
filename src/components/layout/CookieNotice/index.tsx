'use client';

import { useLayoutEffect, useRef } from 'react';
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
    const playedIntro = useRef(false);

    useLayoutEffect(() => {
        if (phase === 'overlay') playedIntro.current = true;
        if (isLegalPath(pathname) || choice || (isHomeRoute && phase !== 'complete')) return;
        const dialog = modal.current;
        if (!dialog) return;
        const show = () => {
            if (!dialog.isConnected || choice) return;
            try {
                const saved = localStorage.getItem(cookieNoticeKey);
                if (saved === 'acknowledged' || saved === 'dismissed') {
                    if (dialog.open) dialog.close();
                    return;
                }
            } catch { /* The notice can still be dismissed for this visit. */ }
            if (dialog.open) return;
            dialog.showModal();
            title.current?.focus({ preventScroll: true });
        };
        // Only wait on the first animated entry. A failed WebGL load must never
        // suppress the notice, and going back from a legal page must show it immediately.
        const wait = playedIntro.current && !reduced && !lightsReady;
        const timer = wait ? window.setTimeout(show, 1700) : undefined;
        if (!wait) show();
        const restore = (event: PageTransitionEvent) => { if (event.persisted) show(); };
        window.addEventListener('pageshow', restore);
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('pageshow', restore);
        };
    }, [pathname, isHomeRoute, phase, lightsReady, reduced]);

    function choose(value: NonNullable<typeof choice>) {
        choice = value;
        try { localStorage.setItem(cookieNoticeKey, value); } catch { /* Keep the decision in memory. */ }
        modal.current?.close();
    }

    return (
        <dialog ref={modal} className={styles.dialog} aria-labelledby="cookie-notice-title" data-no-cursor-trail
            aria-describedby="cookie-notice-description" onCancel={event => event.preventDefault()}>
            <div className={styles.panel}>
                <h2 ref={title} id="cookie-notice-title" tabIndex={-1}>Cookies y privacidad</h2>
                <p id="cookie-notice-description">Recordamos tus preferencias en este navegador. No usamos cookies de publicidad ni de analítica.</p>
                <RouteLink className={styles.policy} href="/politica-de-cookies">Leer la política</RouteLink>
                <div className={styles.actions}>
                    <button type="button" onClick={() => choose('dismissed')}>Seguir sin confirmar</button>
                    <button type="button" onClick={() => choose('acknowledged')}>Entendido</button>
                </div>
            </div>
        </dialog>
    );
}
