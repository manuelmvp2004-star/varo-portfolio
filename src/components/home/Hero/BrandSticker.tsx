'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useHomeIntro } from '@/components/motion/HomeIntroContext';
import { cn } from '@/lib/utils/cn';
import styles from './Hero.module.scss';

const StickerPeel = dynamic(() => import('./StickerPeel/StickerPeel'), { ssr: false });
const imageSrc = '/images/marca/varo-brocha-negra.svg';

export function BrandSticker() {
    const artworkRef = useRef<HTMLDivElement>(null);
    const [placement, setPlacement] = useState<{
        stage: HTMLElement;
        width: number;
        offset: { x: number; y: number };
    }>();
    const { phase } = useHomeIntro();
    const prefersReducedMotion = usePrefersReducedMotion();
    const interactive = phase === 'complete' && !prefersReducedMotion;

    useEffect(() => {
        const artwork = artworkRef.current;
        const stage = artwork?.closest<HTMLElement>('#smooth-content');
        if (!interactive || !artwork || !stage) return;

        const observer = new ResizeObserver(() => {
            const image = artwork.getBoundingClientRect();
            const area = stage.getBoundingClientRect();
            const x = image.left + image.width / 2 - (area.left + area.width / 2);
            const y = image.top + image.height / 2 - (area.top + area.height / 2);
            setPlacement(previous => previous?.stage === stage && previous.width === image.width
                && previous.offset.x === x && previous.offset.y === y
                ? previous : { stage, width: image.width, offset: { x, y } });
        });
        observer.observe(artwork);
        observer.observe(stage);
        return () => observer.disconnect();
    }, [interactive]);

    return (
        <div className={styles.sticker}>
            <div className={cn(styles.stickerArtwork, styles.signatureArtwork)} ref={artworkRef}>
                <Image src={imageSrc} width={981} height={1153} alt="" loading="eager" />
                {interactive && placement && placement.width > 0 && createPortal(
                    <div className={styles.stickerPlayArea}>
                        <StickerPeel
                            imageSrc={imageSrc}
                            width={placement.width}
                            initialPosition={placement.offset}
                            finish="gloss"
                            peelBackHoverPct={23}
                            peelBackActivePct={38}
                            curlRadius={8}
                            backColor="#e5dbc6"
                            lightingIntensity={0.34}
                            shadowIntensity={0.37}
                            swing={0.42}
                            releaseMomentum={false}
                            intro={false}
                        />
                    </div>,
                    placement.stage,
                )}
            </div>
        </div>
    );
}
