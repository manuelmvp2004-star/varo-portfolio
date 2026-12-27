import { ServicesPreview } from '@/components/home/ServicesPreview';
import { SectionTopography } from '@/components/home/SectionTopography';
import SnowCap from '@/components/common/SnowCap/SnowCap';
import { EditorialScroll } from '@/components/motion/EditorialScroll';
import { CurtainSequence, ScrollCurtain } from '@/components/motion/CurtainReveal/ScrollCurtain';
import { RouteLink } from '@/components/motion/RouteLink';
import { buildMetadata } from '@/lib/seo/metadata';
import styles from './Servicios.module.scss';

export const metadata = buildMetadata({
    title: 'Servicios de reformas y mantenimiento en Lucena',
    description: 'Pintura, pladur, tejados, fachadas y SATE, electricidad, fontanería, reformas y mantenimiento en Lucena y Córdoba. Elige los trabajos para tu presupuesto.',
    path: '/servicios',
    ogImage: '/images/pintura-arco.webp',
});

export default function ServiciosPage() {
    return (
        <CurtainSequence className={styles.page}>
            <EditorialScroll />
            <ServicesPreview />
            <section className={styles.credentials} aria-labelledby="certificaciones">
                <h2 id="certificaciones"><ScrollCurtain>Trabajos con certificación.</ScrollCurtain></h2>
                <div>
                    <h3><ScrollCurtain>Pintura ignífuga</ScrollCurtain></h3>
                    <p><ScrollCurtain delay={80}>Podemos certificar la aplicación de pintura ignífuga. Si tu proyecto requiere un documento concreto, lo revisamos contigo antes de preparar el presupuesto.</ScrollCurtain></p>
                    <RouteLink href="/servicios/pintura">Ver pintura</RouteLink>
                </div>
                <div>
                    <h3><ScrollCurtain>Aislamiento exterior</ScrollCurtain></h3>
                    <p><ScrollCurtain delay={120}>Varo cuenta con certificación para instalar sistemas de aislamiento térmico por el exterior (SATE). Puedes consultarnos qué sistema se adapta a tu fachada.</ScrollCurtain></p>
                    <RouteLink href="/servicios/aislamiento-acabados">Ver fachadas y SATE</RouteLink>
                </div>
            </section>
            <section data-home-surface="dark" className={styles.close}>
                <SectionTopography className={styles.lines} />
                <h2><ScrollCurtain>¿Por dónde empezamos?</ScrollCurtain></h2>
                <p><ScrollCurtain delay={90}>Si necesitas varios oficios, cuéntanos qué quieres cambiar. José te ayuda a decidir el orden de los trabajos.</ScrollCurtain></p>
                <SnowCap depth={9} cover={0.45} buildTime={4}>
                    <RouteLink href="/presupuesto" className={styles.action}>Pedir presupuesto</RouteLink>
                </SnowCap>
                <RouteLink href="/zonas-de-servicio" className={styles.zone}>Consultar zona de servicio</RouteLink>
            </section>
        </CurtainSequence>
    );
}
