'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';

let finishNavigation: (() => void) | undefined;

export function commitRouteTransition() {
    finishNavigation?.();
}

export function RouteLink({ href, onNavigate, replace, scroll, ...props }: ComponentProps<typeof Link>) {
    const router = useRouter();
    const pathname = usePathname();

    return (
        <Link {...props} href={href} replace={replace} scroll={scroll} onNavigate={event => {
            let prevented = false;
            onNavigate?.({ preventDefault() { prevented = true; event.preventDefault(); } });
            if (prevented || typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//')
                || new URL(href, window.location.origin).pathname === pathname
                || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

            event.preventDefault();
            if (finishNavigation) return;

            const root = document.documentElement;
            const returningHome = new URL(href, window.location.origin).pathname === '/';
            const canSnapshot = typeof document.startViewTransition === 'function';
            if (returningHome) root.dataset.homeReturn = canSnapshot ? 'snapshot' : 'entry';
            root.dataset.varoTransition = '';
            const clear = () => {
                delete root.dataset.varoTransition;
                if (returningHome) delete root.dataset.homeReturn;
            };
            const committed = new Promise<void>(resolve => {
                const timeout = window.setTimeout(() => finishNavigation?.(), 850);
                finishNavigation = () => {
                    window.clearTimeout(timeout);
                    finishNavigation = undefined;
                    resolve();
                };
            });
            const navigate = () => {
                if (replace) router.replace(href, { scroll });
                else router.push(href, { scroll });
                return committed;
            };

            if (canSnapshot) {
                void document.startViewTransition(navigate).finished.then(clear, clear);
                return;
            }

            void (async () => {
                const main = document.querySelector('main');
                const out = main?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: 'forwards' });
                await out?.finished.catch(() => {});
                await navigate();
                out?.cancel();
                if (returningHome) {
                    const hero = document.getElementById('inicio-portada');
                    await Promise.allSettled(hero?.getAnimations().map(animation => animation.finished) ?? []);
                } else {
                    await document.querySelector('main')?.animate(
                        [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
                        { duration: 320, easing: 'ease-out' },
                    ).finished.catch(() => {});
                }
                clear();
            })();
        }} />
    );
}
