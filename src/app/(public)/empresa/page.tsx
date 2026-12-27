import { ArrowIcon } from '@/components/common/ArrowIcon';
import SnowCap from '@/components/common/SnowCap/SnowCap';
import Image from 'next/image';
import { RouteLink } from '@/components/motion/RouteLink';
import { buildMetadata } from '@/lib/seo/metadata';
import { FounderPortrait, ServicesJump } from './FounderPortrait';
import { ScrollCurtain, CurtainSequence } from '@/components/motion/CurtainReveal/ScrollCurtain';
import { EditorialScroll } from '@/components/motion/EditorialScroll';
import { CompanyScene } from './CompanyStory';
import styles from './Empresa.module.scss';

export const metadata = buildMetadata({
    title: 'Quién está detrás de Varo',
    description: 'Conoce a José Varo Pérez y cómo trabaja Multiservicios Varo en reformas y mantenimiento desde Lucena, Córdoba.',
    path: '/empresa',
});

const services = [
    { title: 'Pintura y acabados', description: 'Preparamos las superficies y cuidamos el acabado de paredes, techos y fachadas.', href: '/servicios/pintura' },
    { title: 'Pladur y techos', description: 'Levantamos tabiques y montamos falsos techos para reorganizar y acondicionar espacios.', href: '/servicios/pladur-techos' },
    { title: 'Electricidad', description: 'Adaptamos instalaciones, iluminación y tomas de corriente a las necesidades del espacio.', href: '/servicios/electricidad' },
    { title: 'Fontanería y termos', description: 'Instalamos las tomas de agua de baños y cocinas y cambiamos termos.', href: '/servicios/fontaneria' },
    { title: 'Tejados y cubiertas', description: 'Reparamos tejados, impermeabilizamos cubiertas y colocamos canalones.', href: '/servicios/tejados-cubiertas' },
    { title: 'Fachadas y SATE', description: 'Aislamos por el exterior y renovamos los revestimientos de la fachada.', href: '/servicios/aislamiento-acabados' },
    { title: 'Reformas interiores', description: 'Coordinamos los oficios para renovar una estancia, una vivienda completa o un local.', href: '/servicios/reformas-interiores' },
    { title: 'Mantenimiento y reparaciones', description: 'Atendemos arreglos puntuales y reparaciones que necesitan varios oficios.', href: '/servicios/mantenimiento' },
];

const phases = [
    { title: 'Revisar antes de proponer', description: 'Vemos cómo se usa el espacio y qué necesita: una distribución nueva, reparar una superficie o adaptar la instalación. Si varios oficios se pisan entre sí, lo resolvemos en la planificación.' },
    { title: 'Acordar el alcance', description: 'Concretamos las partidas, los materiales y el orden de los trabajos. Si al abrir un tabique o levantar un revestimiento aparece un imprevisto, te explicamos el cambio antes de seguir.' },
    { title: 'Revisar contigo al final', description: 'Comprobamos remates, uniones y funcionamiento. Aprovechamos ese repaso para hablar de cómo cuidar los acabados y qué conviene revisar con el tiempo.' },
];

export default function EmpresaPage() {
    return (
        <CurtainSequence className={styles.page}>
            <EditorialScroll />
            <section className={styles.hero} aria-labelledby="empresa-title">
                <div className={styles.intro}>
                    <p className={styles.eyebrow}><ScrollCurtain>La empresa · Lucena, Córdoba</ScrollCurtain></p>
                    <h1 id="empresa-title"><ScrollCurtain delay={80}>Detrás de Varo</ScrollCurtain><em><ScrollCurtain delay={155}>está José.</ScrollCurtain></em></h1>
                    <div className={styles.profile}>
                        <p><ScrollCurtain delay={220}>José Varo Pérez está al frente de Multiservicios Varo. Desde Lucena coordinamos reformas y trabajos de mantenimiento para viviendas y locales.</ScrollCurtain></p>
                    </div>
                    <ScrollCurtain block delay={300}><div className={styles.heroLinks}>
                        <RouteLink className={styles.button} href="/contacto">Habla con Varo <span aria-hidden="true"><ArrowIcon /></span></RouteLink>
                        <ServicesJump />
                    </div></ScrollCurtain>
                </div>
                <div className={styles.display}>
                    <FounderPortrait />
                    <RouteLink className={styles.reforms} href="/servicios/reformas-interiores">
                        <strong><ScrollCurtain>Reformas interiores</ScrollCurtain></strong><small><ScrollCurtain delay={95}>Viviendas y locales</ScrollCurtain></small>
                    </RouteLink>
                    <RouteLink className={styles.maintenance} href="/servicios/mantenimiento">
                        <strong><ScrollCurtain>Mantenimiento</ScrollCurtain></strong><small><ScrollCurtain delay={95}>Trabajos puntuales</ScrollCurtain></small>
                    </RouteLink>
                </div>
            </section>
            <section className={styles.story} aria-label="Cómo surge una reforma">
                <div className={styles.sectionIntro}>
                    <h2><ScrollCurtain>Todo empieza por entender el espacio.</ScrollCurtain></h2>
                    <p><ScrollCurtain delay={115}>En una vivienda importa cómo se vive cada estancia. En un local, cómo se atiende, se circula o se trabaja. José escucha qué quieres cambiar y ayuda a ordenar las decisiones antes de empezar la obra.</ScrollCurtain></p>
                </div>
                <figure className={styles.storyImage}>
                    <ScrollCurtain media><Image src="/images/proyecto-cocina.webp" alt="Cocina conceptual con luz natural, madera y revestimientos claros"
                        width={1100} height={780} sizes="(max-width: 760px) calc(100vw - 32px), 56vw" unoptimized /></ScrollCurtain>
                    <figcaption><ScrollCurtain delay={150}>Imagen conceptual · Distribución y acabados</ScrollCurtain></figcaption>
                </figure>
            </section>
            <CompanyScene />
            <section id="que-hacemos" className={styles.services} tabIndex={-1}>
                <div className={styles.sectionIntro}>
                    <h2><ScrollCurtain>Qué hacemos.</ScrollCurtain></h2>
                    <p><ScrollCurtain delay={115}>Podemos encargarnos de un trabajo puntual o coordinar varios oficios en la misma reforma.</ScrollCurtain></p>
                </div>
                <ul className={styles.serviceList}>
                    {services.map(service => (
                        <li key={service.href}>
                            <RouteLink href={service.href}>
                                <span><strong><ScrollCurtain>{service.title}</ScrollCurtain></strong><small><ScrollCurtain delay={95}>{service.description}</ScrollCurtain></small></span>
                            </RouteLink>
                        </li>
                    ))}
                </ul>
            </section>
            <section className={styles.process}>
                <div className={styles.sectionIntro}>
                    <h2><ScrollCurtain>Cómo trabajamos.</ScrollCurtain></h2>
                </div>
                <ol className={styles.steps}>
                    {phases.map((phase, index) => (
                        <li key={phase.title}>
                            <div className={styles.phase} aria-hidden="true"><ScrollCurtain>0{index + 1}</ScrollCurtain></div>
                            <h3><ScrollCurtain>{phase.title}</ScrollCurtain></h3>
                            <p><ScrollCurtain delay={115}>{phase.description}</ScrollCurtain></p>
                        </li>
                    ))}
                </ol>
                <div className={styles.projectLink}>
                    <ScrollCurtain block delay={160}><RouteLink className={styles.button} href="/proyectos">Explorar proyectos <span aria-hidden="true"><ArrowIcon /></span></RouteLink></ScrollCurtain>
                </div>
            </section>
            <section className={styles.story} aria-label="Qué contar para empezar">
                <figure className={styles.storyImage}>
                    <ScrollCurtain media><Image src="/images/proyecto-bano.webp" alt="Baño conceptual con ducha, mueble de madera y revestimiento mineral"
                        width={1100} height={780} sizes="(max-width: 760px) calc(100vw - 32px), 56vw" unoptimized /></ScrollCurtain>
                    <figcaption><ScrollCurtain delay={150}>Imagen conceptual · Materiales en zonas húmedas</ScrollCurtain></figcaption>
                </figure>
                <div className={styles.sectionIntro}>
                    <h2><ScrollCurtain>Cuéntanos qué quieres cambiar.</ScrollCurtain></h2>
                    <p><ScrollCurtain delay={115}>Con saber dónde está el inmueble, qué problema quieres resolver y cuándo te gustaría empezar, podemos valorar el trabajo. Si tienes medidas, fotos o un plano, podemos comentarlos después.</ScrollCurtain></p>
                    <ScrollCurtain block delay={160}>
                        <SnowCap depth={8} cover={0.5} theme="light">
                            <RouteLink className={styles.button} href="/presupuesto">Pedir presupuesto <span aria-hidden="true"><ArrowIcon /></span></RouteLink>
                        </SnowCap>
                    </ScrollCurtain>
                </div>
            </section>
        </CurtainSequence>
    );
}
