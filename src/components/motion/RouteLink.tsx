'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRef, type ComponentProps } from 'react';

let finishNavigation: (() => void) | undefined;

export function commitRouteTransition() {
    finishNavigation?.();
}

export function RouteLink({ href, onNavigate, replace, scroll, prefetch, onPointerEnter, onFocus, ...props }: ComponentProps<typeof Link>) {
    const router = useRouter();
    const pathname = usePathname();
    const warmed = useRef<string | null>(null);
    // The full footer can enter the viewport at once. Reserve network capacity
    // for visible images and only warm a destination on explicit interest.
    const warm = () => {
        if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//')
            || href === pathname || prefetch != null || warmed.current === href
            || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        warmed.current = href;
        router.prefetch(href, { onInvalidate: () => { warmed.current = null; } });
    };

    return (
        <Link {...props} href={href} replace={replace} scroll={scroll} prefetch={prefetch ?? false}
            onPointerEnter={event => {
                onPointerEnter?.(event);
                if (event.pointerType === 'mouse') warm();
            }}
            onFocus={event => { onFocus?.(event); if (event.currentTarget.matches(':focus-visible')) warm(); }}
            onNavigate={event => {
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
                const timeout = window.setTimeout(() => finishNavigation?.(), 220);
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
                const out = main?.animate([{ opacity: 1 }, { opacity: .8 }], { duration: 120, fill: 'forwards' });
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
