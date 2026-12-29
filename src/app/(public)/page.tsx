import Image from 'next/image';
import Script from 'next/script';
import { headers } from 'next/headers';
import { Hero } from '@/components/home/Hero';
import { SectionTopography } from '@/components/home/SectionTopography';
import { CurtainSequence, ScrollCurtain } from '@/components/motion/CurtainReveal/ScrollCurtain';
import { EditorialScroll } from '@/components/motion/EditorialScroll';
import { RouteLink } from '@/components/motion/RouteLink';
import { buildHomeIntroBootstrapScript } from '@/components/motion/homeIntro.shared';
import { buildMetadata } from '@/lib/seo/metadata';
import styles from './Home.module.scss';

export const metadata = buildMetadata({
    title: 'Reformas y Multiservicios Premium en Lucena',
    path: '/',
});

const spaces = [
    { image: 'umbral-salon', alt: 'Salón abierto al patio con ventanales de suelo a techo', name: 'Casa Umbral', detail: 'Salón' },
    { image: 'proyecto-bano', alt: 'Ducha a ras de suelo junto a un mueble de madera', name: 'Piedra y madera', detail: 'Baño' },
    { image: 'proyecto-carpinteria', alt: 'Paso entre dos estancias con puertas de madera natural', name: 'Carpintería interior', detail: 'Entrada' },
];

const services = [
    {
        title: 'Reformar el espacio', image: 'proyecto-cocina',
        copy: 'Si quieres abrir la cocina al salón o dividir un local, estudiamos contigo la distribución, los pasos y la luz que recibe cada estancia.',
        items: [['Reformas interiores', 'reformas-interiores'], ['Pladur y techos', 'pladur-techos']],
    },
    {
        title: 'Elegir los acabados', image: 'umbral-comedor',
        copy: 'Preparamos las paredes y elegimos pinturas y revestimientos según el uso de cada habitación. También revisamos dónde conviene mejorar el aislamiento.',
        items: [['Pintura', 'pintura'], ['Fachadas y SATE', 'aislamiento-acabados'], ['Tejados y cubiertas', 'tejados-cubiertas']],
    },
    {
        title: 'Mantenerlo a punto', image: 'umbral-ventanal',
        copy: 'Desde cambiar la iluminación hasta reparar una pared, nos ocupamos de los trabajos que necesita una vivienda o un local en uso.',
        items: [['Electricidad', 'electricidad'], ['Fontanería y termos', 'fontaneria'], ['Mantenimiento', 'mantenimiento']],
    },
];

const shortcuts = [
    { image: 'umbral-4k', title: 'Cómo trabajamos', href: '/empresa' },
    { image: 'proyecto-cocina', title: 'Qué hacemos', href: '/servicios' },
    { image: 'proyecto-carpinteria', title: 'Dónde trabajamos', href: '/zonas-de-servicio' },
    { image: 'interior-listones', title: 'Pedir presupuesto', href: '/presupuesto' },
];

function TextLink({ href, children }: { href: string; children: string }) {
    return (
        <ScrollCurtain delay={110}>
            <RouteLink href={href} className={styles.link}>{children}</RouteLink>
        </ScrollCurtain>
    );
}

function HomeImage({ image, alt = '', delay = 0 }: { image: string; alt?: string; delay?: number }) {
    return (
        <ScrollCurtain media delay={delay} className={styles.photo}>
            <Image src={'/images/' + image + '.webp'} alt={alt} fill unoptimized />
        </ScrollCurtain>
    );
}

export default async function Home() {
    const nonce = (await headers()).get('x-nonce') ?? undefined;
    return (
        <>
            <Script
                id="home-intro-bootstrap"
                nonce={nonce}
                strategy="beforeInteractive"
                dangerouslySetInnerHTML={{ __html: buildHomeIntroBootstrapScript() }}
            />
            <div className={styles.home}>
                <EditorialScroll />
                <Hero />
                <CurtainSequence className={styles.journey}>
                    <section className={styles.about} aria-labelledby="inicio-empresa">
                        <h2 id="inicio-empresa" className={styles.label}><ScrollCurtain>La empresa</ScrollCurtain></h2>
                        <div>
                            <p className={styles.statement}><ScrollCurtain>En Varo reformamos viviendas y locales en Lucena y Córdoba.</ScrollCurtain></p>
                            <div className={styles.bio}>
                                <p><ScrollCurtain delay={90}>José Varo coordina los oficios de cada obra. Con él puedes decidir qué conservar, qué cambiar y por dónde empezar.</ScrollCurtain></p>
                                <TextLink href="/empresa">Conoce a José</TextLink>
                            </div>
                        </div>
                    </section>
                    <section className={styles.works} aria-labelledby="inicio-proyectos">
                        <div className={styles.head}>
                            <h2 id="inicio-proyectos"><ScrollCurtain>Proyectos.</ScrollCurtain></h2>
                            <TextLink href="/proyectos">Ver todos los proyectos</TextLink>
                        </div>
                        <div className={styles.gallery}>
                            {spaces.map(space => (
                                <figure key={space.image}>
                                    <RouteLink href="/proyectos"><HomeImage image={space.image} alt={space.alt} /></RouteLink>
                                    <figcaption><ScrollCurtain delay={140}>{space.name}</ScrollCurtain><ScrollCurtain delay={180}>{space.detail}</ScrollCurtain></figcaption>
                                </figure>
                            ))}
                        </div>
                        <p className={styles.credit}>Imágenes conceptuales de interiores</p>
                    </section>
                    <section className={styles.services} data-home-surface="dark" aria-labelledby="inicio-servicios">
                        <div className={styles.terrainRail} aria-hidden="true">
                            <SectionTopography className={styles.terrain} />
                        </div>
                        <div className={styles.head}>
                            <h2 id="inicio-servicios"><ScrollCurtain>Qué hacemos.</ScrollCurtain></h2>
                            <TextLink href="/presupuesto">Pedir presupuesto</TextLink>
                        </div>
                        {services.map((service, i) => (
                            <article key={service.title}>
                                <div>
                                    <span className={styles.number} aria-hidden="true"><ScrollCurtain>0{i + 1}</ScrollCurtain></span>
                                    <h3><ScrollCurtain>{service.title}</ScrollCurtain></h3>
                                    <p><ScrollCurtain delay={90}>{service.copy}</ScrollCurtain></p>
                                    {service.items.map(([label, slug]) => (
                                        <TextLink key={slug} href={'/servicios/' + slug}>{label}</TextLink>
                                    ))}
                                </div>
                                <HomeImage image={service.image} />
                            </article>
                        ))}
                        <TextLink href="/servicios">Todos los servicios</TextLink>
                    </section>
                    <section className={styles.more} aria-labelledby="inicio-consulta">
                        <div className={styles.head}>
                            <span className={styles.label}><ScrollCurtain>Multiservicios Varo</ScrollCurtain></span>
                            <h2 id="inicio-consulta"><ScrollCurtain>Antes de la obra.</ScrollCurtain></h2>
                            <TextLink href="/contacto">Hablemos</TextLink>
                        </div>
                        <div className={styles.tiles}>
                            {shortcuts.map((item, i) => (
                                <RouteLink key={item.href} href={item.href}>
                                    <HomeImage image={item.image} delay={i * 65} />
                                    <span className={styles.tileTitle}><ScrollCurtain delay={230 + i * 65}>{item.title}</ScrollCurtain></span>
                                </RouteLink>
                            ))}
                        </div>
                    </section>
                </CurtainSequence>
            </div>
        </>
    );
}
