'use client';

import { useEffect } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useHomeIntro } from './HomeIntroContext';

// Keep document coordinates intact for sticky scenes, the header and the sticker.
export function EditorialScroll() {
    const reduced = usePrefersReducedMotion();
    const { isReadyForReveals } = useHomeIntro();

    useEffect(() => {
        if (reduced || !isReadyForReveals || !matchMedia('(pointer: fine)').matches) return;
        let disposed = false;
        let cleanup: (() => void) | undefined;

        void import('lenis').then(({ default: Lenis }) => {
            if (disposed) return;
            const scroll = new Lenis({
                autoRaf: true,
                lerp: .105,
                syncTouch: false,
                prevent: node => node instanceof HTMLDialogElement,
            });
            const syncDialogs = () => {
                if (document.querySelector('dialog[open]')) scroll.stop();
                else scroll.start();
            };
            const observer = new MutationObserver(syncDialogs);
            observer.observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true });
            syncDialogs();
            cleanup = () => {
                observer.disconnect();
                scroll.destroy();
            };
        });

        return () => { disposed = true; cleanup?.(); };
    }, [reduced, isReadyForReveals]);

    return null;
}
