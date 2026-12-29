import type { CSSProperties, ReactNode } from 'react';
import styles from './CurtainReveal.module.scss';

// Clipped label reveal adapted from React Bits Staggered Menu.
// License: public/notices/react-bits.txt.
export function CurtainReveal({ children, play, delay = 0 }: {
    children: ReactNode;
    play: boolean;
    delay?: number;
}) {
    return (
        <span
            className={styles.mask}
            data-reveal={play ? '' : undefined}
            style={{ '--curtain-delay': `${delay}ms` } as CSSProperties}
        >
            <span className={styles.label}>{children}</span>
        </span>
    );
}
