'use client';

import { useState, type ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';
import styles from './MenuToggle.module.scss';

type MenuToggleProps = Omit<ComponentProps<'button'>, 'onPointerEnter'> & {
    inDialog?: boolean;
    ready?: boolean;
};

function SquareGlyph({ close = false, draw = false }: { close?: boolean; draw?: boolean }) {
    return (
        <svg
            className={close ? styles.cross : styles.plus}
            data-draw={draw ? '' : undefined}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            focusable="false"
        >
            <rect x="4" y="4" width="16" height="16" rx="1" />
            <path d={close ? 'm8 8 8 8' : 'M7 12h10'} />
            <path d={close ? 'm16 8-8 8' : 'M12 7v10'} />
        </svg>
    );
}

export function MenuToggle({ inDialog = false, ready = true, className, ...props }: MenuToggleProps) {
    const [draw, setDraw] = useState(0);

    return (
        <button
            {...props}
            type="button"
            className={cn(styles.button, className)}
            onPointerEnter={event => {
                if (!inDialog && event.pointerType === 'mouse') setDraw(previous => previous + 1);
            }}
        >
            <span className={styles.labelWindow} aria-hidden="true">
                <span className={styles.labelTrack}>
                    <span>Menú</span>
                    <span>Cerrar</span>
                    {inDialog && <><span>Menú</span><span>Cerrar</span></>}
                </span>
            </span>
            <span className={styles.icon} aria-hidden="true">
                {ready && <SquareGlyph key={inDialog ? 'rest' : draw} draw={!inDialog} />}
                {inDialog && <SquareGlyph close />}
            </span>
        </button>
    );
}
