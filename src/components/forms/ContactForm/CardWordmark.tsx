import { useId } from 'react';
import styles from './ContactCard.module.scss';

const letters = ['V', 'a', 'r', 'o'];

// Solid outline and wipe fill adapted from React Bits Stroke Text.
// License: public/notices/react-bits.txt.
export function CardWordmark() {
    const fillId = useId();
    return (
        <svg className={styles.wordmark} viewBox="0 0 270 105" aria-hidden="true">
            <defs>
                <clipPath id={fillId}>
                    <rect className={styles.wordmarkWipe} width="270" height="105" />
                </clipPath>
            </defs>
            <g className={styles.wordmarkOutline} fill="none" stroke="currentColor" strokeWidth="1">
                <text x="10" y="87">
                    {letters.map(letter => <tspan key={letter}>{letter}</tspan>)}
                </text>
                <text className={`${styles.copyright} ${styles.copyrightOutline}`} x="230" y="29" strokeWidth=".55">©</text>
            </g>
            <g clipPath={`url(#${fillId})`} fill="currentColor">
                <text x="10" y="87">
                    {letters.map(letter => <tspan key={letter}>{letter}</tspan>)}
                </text>
                <text className={styles.copyright} x="230" y="29">©</text>
            </g>
        </svg>
    );
}
