import Image from 'next/image';
import { BudgetButton } from './BudgetButton';
import SnowCap from '@/components/common/SnowCap/SnowCap';
import { IntroOverlay } from '@/components/motion/IntroOverlay';
import { cn } from '@/lib/utils/cn';
import { BrandSticker } from './BrandSticker';
import { HeroDetails } from './HeroDetails';
import { HeroLights } from './HeroLights';
import styles from './Hero.module.scss';

function Signature({ onPaper = false }: { onPaper?: boolean }) {
    return (
        <div className={cn(styles.brandPlane, onPaper && styles.onPaper)}>
            <div className={styles.signature}>
                <div className={styles.wordmark} aria-hidden="true">
                    <div className={styles.signatureArtwork}>
                        <span className={styles.name}>Varo<sup>©</sup></span>
                        <span className={styles.descriptor}>Multiservicios</span>
                    </div>
                </div>
                {!onPaper && <BrandSticker />}
            </div>
        </div>
    );
}

export function Hero() {
    return (
        <section id="inicio-portada" className={styles.hero} data-home-surface="dark" aria-labelledby="inicio-titulo">
            <Image
                id="inicio-foto"
                className={styles.photo}
                src="/images/interior-listones.webp"
                alt="Interior en negro carbón con un revestimiento de listones verticales de madera"
                fill
                preload
                unoptimized
                sizes="100vw"
            />
            <div className={styles.shade} aria-hidden="true" />
            <HeroLights />
            <Signature />
            <IntroOverlay><Signature onPaper /></IntroOverlay>
            <div className={styles.guides} aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => <span key={index} />)}
            </div>
            <div className={styles.skeleton} aria-hidden="true">
                <div className={styles.skeletonNav}><span /><span /><span /><span /></div>
                <span className={styles.skeletonBrand} />
                <div className={styles.skeletonCopy}><span /><span /></div>
                <span className={styles.skeletonAction} />
                <div className={styles.skeletonDetails}>
                    <span /><span /><span />
                </div>
            </div>

            <div className={styles.content}>
                <div className={styles.textBlock}>
                    <h1 id="inicio-titulo" className={styles.heading}>Reformas y mantenimiento.</h1>
                    <p className={styles.description}>Pintura, pladur y electricidad en Lucena y Córdoba.</p>
                </div>
                <div className={styles.budget}>
                    <SnowCap depth={9} cover={0.55} buildTime={5}><BudgetButton /></SnowCap>
                </div>
                <HeroDetails />
            </div>
        </section>
    );
}
