import Image from 'next/image';
import { RouteLink as Link } from '@/components/motion/RouteLink';
import { navigation } from '@/data/navigation';
import { ProjectDate } from './ProjectDate';
import styles from './Hero.module.scss';

const trades = navigation.find(item => item.href === '/servicios')?.children ?? [];
const examples = [
    { file: 'detalle-carpinteria', alt: 'Carpintería de roble' },
    { file: 'detalle-cocina', alt: 'Cocina con mobiliario verde' },
    { file: 'detalle-listones', alt: 'Panelado de listones' },
    { file: 'detalle-bano', alt: 'Baño con revestimiento de piedra clara' },
];

export function HeroDetails() {
    return (
        <div className={styles.details} data-home-intro-end>
            <div className={styles.trust}>
                <div className={styles.portraits}>
                    <div className={styles.profiles} aria-hidden="true">
                        {[1, 2, 3, 4, 5].map(profile => (
                            <span key={profile}>
                                <Image src={`/images/retrato-ilustrativo-${profile}.webp`} width={112} height={112} alt="" unoptimized />
                            </span>
                        ))}
                    </div>
                    <small className={styles.credit}>Retratos ilustrativos de IA</small>
                </div>
                <p><strong>Más de 50 clientes</strong><span>en nuestras zonas</span></p>
            </div>
            <div className={styles.tradeWindow}>
                <div className={styles.tradeTrack}>
                    {[false, true].map(duplicate => (
                        <ul key={String(duplicate)} aria-hidden={duplicate || undefined} aria-label="Servicios">
                            {trades.map(trade => <li key={trade.href}>{trade.label}</li>)}
                        </ul>
                    ))}
                </div>
            </div>
            <Link
                href="/proyectos"
                className={styles.workPreview}
                aria-labelledby="inicio-proyectos"
                aria-describedby="inicio-proyectos-credito"
            >
                <div className={styles.workHeading}>
                    <span id="inicio-proyectos" className={styles.workLabel}>Proyectos</span>
                    <ProjectDate />
                </div>
                <ul className={styles.thumbnails}>
                    {examples.map(example => (
                        <li key={example.file}>
                            <Image src={`/images/${example.file}.webp`} width={200} height={130} alt={example.alt} unoptimized />
                        </li>
                    ))}
                </ul>
                <small id="inicio-proyectos-credito" className={styles.credit}>Portada y miniaturas conceptuales de IA</small>
            </Link>
        </div>
    );
}
