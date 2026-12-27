'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { clearHomeIntroDocumentState } from './homeIntro.shared';

export type HomeIntroPhase = 'idle' | 'overlay' | 'settled' | 'content' | 'complete';

interface HomeIntroContextValue {
    isHomeRoute: boolean;
    isFormRoute: boolean;
    isReadyForReveals: boolean;
    phase: HomeIntroPhase;
    setPhase: (phase: HomeIntroPhase) => void;
    lightsReady: boolean;
    setLightsReady: (ready: boolean) => void;
}

const HomeIntroContext = createContext<HomeIntroContextValue | null>(null);

export function HomeIntroProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const isHomeRoute = pathname === '/';
    const isFormRoute = pathname === '/presupuesto' || pathname === '/contacto';

    useEffect(() => {
        if (!isHomeRoute) {
            clearHomeIntroDocumentState();
        }
    }, [isHomeRoute]);

    return (
        <HomeIntroProviderState key={pathname} isHomeRoute={isHomeRoute} isFormRoute={isFormRoute}>
            {children}
        </HomeIntroProviderState>
    );
}

function HomeIntroProviderState({
    children,
    isHomeRoute,
    isFormRoute,
}: {
    children: React.ReactNode;
    isHomeRoute: boolean;
    isFormRoute: boolean;
}) {
    const [phase, setPhase] = useState<HomeIntroPhase>(isHomeRoute ? 'idle' : 'complete');
    const [lightsReady, setLightsReady] = useState(false);

    const value = useMemo(
        () => ({
            isHomeRoute,
            isFormRoute,
            isReadyForReveals: !isHomeRoute || phase === 'complete',
            phase,
            setPhase,
            lightsReady,
            setLightsReady,
        }),
        [isHomeRoute, isFormRoute, phase, lightsReady]
    );

    return <HomeIntroContext.Provider value={value}>{children}</HomeIntroContext.Provider>;
}

export function useHomeIntro() {
    const context = useContext(HomeIntroContext);

    if (!context) {
        throw new Error('useHomeIntro must be used within a HomeIntroProvider.');
    }

    return context;
}
