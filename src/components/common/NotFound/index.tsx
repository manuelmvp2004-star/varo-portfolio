'use client';

import Link from 'next/link';
import { useDarkTheme } from '@/components/layout/ThemeToggle';
import NotFound from './NotFound';

export function MissingContent() {
    const dark = useDarkTheme();
    return (
        <NotFound
            theme={dark ? 'dark' : 'light'}
            accent={dark ? '#f8f7f4' : '#171717'}
            fontWeight={700}
            tilt={0.45}
            dissolve={0.28}
            depth={0.62}
            density={1.4}
            secondary={<Link className="not-found__home" href="/servicios">Ver servicios</Link>}
        />
    );
}
