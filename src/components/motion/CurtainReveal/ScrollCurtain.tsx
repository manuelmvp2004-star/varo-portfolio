'use client';

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import styles from './CurtainReveal.module.scss';

// One observer for each page, with the same masked entrance as the menu.
// The server output is readable even when animations cannot be initialised.
export function CurtainSequence({ children, className }: { children: ReactNode; className: string }) {
    const root = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const node = root.current;
        if (!node || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.setAttribute('data-reveal', '');
                observer.unobserve(entry.target);
            }
        }, { rootMargin: '64px 0px 80px 0px' });
        node.dataset.sequence = '';
        node.querySelectorAll('[data-curtain]').forEach(element => observer.observe(element));
        return () => {
            observer.disconnect();
            delete node.dataset.sequence;
        };
    }, []);

    return <div ref={root} className={className} data-home-surface="light">{children}</div>;
}

export function ScrollCurtain({ children, delay = 0, media = false, block = false, className }: {
    children: ReactNode;
    delay?: number;
    media?: boolean;
    block?: boolean;
    className?: string;
}) {
    const Tag = block ? 'div' : 'span';
    return (
        <Tag data-curtain={media ? 'image' : 'text'} className={styles.mask + (className ? ' ' + className : '')}
            style={{ '--curtain-delay': delay + 'ms' } as CSSProperties}>
            <Tag className={styles.label}>{children}</Tag>
        </Tag>
    );
}
