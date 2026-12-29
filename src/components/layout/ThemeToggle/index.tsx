'use client';

import { useSyncExternalStore } from 'react';
import { cn } from '@/lib/utils/cn';
import { themeEvent, themeStorageKey } from './theme';
import styles from './ThemeToggle.module.scss';

function isDark() {
    return document.documentElement.dataset.varoTheme === 'dark';
}

function subscribe(update: () => void) {
    const sync = (event: StorageEvent) => {
        if (event.key !== themeStorageKey && event.key !== null) return;
        document.documentElement.dataset.varoTheme = event.newValue === 'dark' ? 'dark' : 'light';
        update();
    };
    window.addEventListener(themeEvent, update);
    window.addEventListener('storage', sync);
    return () => {
        window.removeEventListener(themeEvent, update);
        window.removeEventListener('storage', sync);
    };
}

export function useDarkTheme() {
    return useSyncExternalStore(subscribe, isDark, () => false);
}

export function ThemeToggle({ className }: { className?: string }) {
    const dark = useDarkTheme();
    return (
        <button
            type="button"
            className={cn(styles.toggle, className)}
            aria-label="Modo oscuro"
            aria-pressed={dark}
            title={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            onClick={() => {
                const theme = isDark() ? 'light' : 'dark';
                document.documentElement.dataset.varoTheme = theme;
                try { localStorage.setItem(themeStorageKey, theme); } catch { /* The current page can still change. */ }
                window.dispatchEvent(new Event(themeEvent));
            }}
        >
            <span className={styles.track} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                    <path d="M20 15.1A8.3 8.3 0 0 1 8.9 4a8.4 8.4 0 1 0 11.1 11.1Z" strokeLinejoin="round" />
                </svg>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                    <circle cx="12" cy="12" r="3.8" />
                    <path d="M12 2.5v2m0 15v2m9.5-9.5h-2m-15 0h-2m16.2-6.7-1.4 1.4m-10.6 10.6-1.4 1.4m13.4 0-1.4-1.4M6.7 6.7 5.3 5.3" />
                </svg>
            </span>
        </button>
    );
}
