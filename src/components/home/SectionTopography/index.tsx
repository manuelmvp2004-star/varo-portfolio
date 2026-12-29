'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

// Topography by React Bits (David Haz). See public/notices/react-bits.txt.
const Topography = dynamic(() => import('./Topography'), { ssr: false });

export function SectionTopography({ className }: { className: string }) {
    const area = useRef<HTMLDivElement>(null);
    const [nearViewport, setNearViewport] = useState(false);
    const reduced = usePrefersReducedMotion();

    useEffect(() => {
        if (!area.current || reduced) return;

        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            // The renderer suspends offscreen. Reuse its buffers when scrolling back.
            setNearViewport(true);
            observer.disconnect();
        }, { rootMargin: '260px 0px' });
        observer.observe(area.current);
        return () => observer.disconnect();
    }, [reduced]);

    return (
        <div ref={area} className={className} aria-hidden="true">
            {nearViewport && !reduced && (
                <Topography
                    color="#ffffff"
                    lineCount={22}
                    lineWidth={1.2}
                    elevation={1}
                    foreground={0.2}
                    tilt={32}
                    speed={0.25}
                    direction="forward"
                    glow={0.6}
                    brightness={1.22}
                    depthOfField={0.4}
                    fog={0.35}
                    hoverEffect="lift"
                    clickEffect="pulse"
                    dpr={1.25}
                    style={{}}
                />
            )}
        </div>
    );
}
