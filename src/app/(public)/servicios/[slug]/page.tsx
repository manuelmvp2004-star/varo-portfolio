import Image from 'next/image';
import { notFound } from 'next/navigation';
import { EditorialScroll } from '@/components/motion/EditorialScroll';
import { CurtainSequence, ScrollCurtain } from '@/components/motion/CurtainReveal/ScrollCurtain';
import { RouteLink } from '@/components/motion/RouteLink';
import { getServiceBySlug, services } from '@/data/services';
import { buildMetadata } from '@/lib/seo/metadata';
import { WorkPicker } from '@/components/home/ServicesPreview/WorkPicker';
import shared from '../Servicios.module.scss';
import styles from './ServiceDetail.module.scss';

type ServicePageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: ServicePageProps) {
    const { slug } = await params;
    const service = getServiceBySlug(slug);
    if (!service) return { title: '404 · Página no encontrada' };
    return buildMetadata({
        title: service.title + ' en Lucena',
        description: service.description,
        path: '/servicios/' + slug,
        ogImage: '/images/' + service.image + '.webp',
    });
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
    const { slug } = await params;
    const service = getServiceBySlug(slug);
    if (!service) notFound();
    const index = services.indexOf(service);
    const next = services[(index + 1) % services.length];

    return (
        <CurtainSequence className={shared.page}>
            <EditorialScroll />
            <article className={styles.detail}>
                <div className={styles.head}>
                    <RouteLink href="/servicios">Todos los servicios</RouteLink>
                    <span>{String(index + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}</span>
                </div>
                <div className={styles.layout}>
                    <div className={styles.intro}>
                        <h1><ScrollCurtain>{service.title}.</ScrollCurtain></h1>
                        <p><ScrollCurtain delay={80}>{service.longDescription}</ScrollCurtain></p>
                    </div>
                    <figure className={styles.scene}>
                        <ScrollCurtain media delay={90}>
                            <Image src={'/images/' + service.image + '.webp'} alt={service.alt} fill unoptimized loading="eager" />
                        </ScrollCurtain>
                        <figcaption>Imagen conceptual</figcaption>
                    </figure>
                    <WorkPicker key={slug} slug={slug} jobs={service.features} tip={service.tip} />
                </div>
                <nav aria-label="Continuar por los servicios" className={styles.more}>
                    <span>Siguiente servicio</span>
                    <RouteLink href={'/servicios/' + next.slug}><ScrollCurtain>{next.title}.</ScrollCurtain></RouteLink>
                </nav>
            </article>
        </CurtainSequence>
    );
}
