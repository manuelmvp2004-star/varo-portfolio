import { Container } from '@/components/common/Container';
import { FeaturedProjects } from '@/components/home/FeaturedProjects';
import { FinalCTA } from '@/components/home/FinalCTA';
import { ProjectRibbon } from '@/components/projects/ProjectRibbon';
import { buildMetadata } from '@/lib/seo/metadata';
import styles from './Proyectos.module.scss';

export const metadata = buildMetadata({
    title: 'Nuestros Proyectos',
    description: 'Explora seis proyectos conceptuales de Multiservicios Varo y compara cada espacio en obra con su acabado final.',
    path: '/proyectos',
});

const projectFocus = [
    {
        title: 'Vivienda habitada',
        description:
            'Intervenciones planificadas para minimizar impacto en el día a día, con secuencias de trabajo limpias y controladas.',
    },
    {
        title: 'Local y oficina en uso',
        description:
            'Ejecución por fases para mantener actividad operativa, reduciendo paradas y coordinando entregas por hitos.',
    },
    {
        title: 'Rehabilitación técnica',
        description:
            'Mejora de envolvente, instalaciones y acabados con criterios de durabilidad, eficiencia y facilidad de mantenimiento.',
    },
];

export default function ProyectosPage() {
    return (
        <div className={styles.projects} data-projects-page>
            <ProjectRibbon />

            <div data-home-surface="light">
                <FeaturedProjects showViewAll={false} compact />

                <section className={styles.focus}>
                    <Container>
                        <header className={styles.focusHead} data-page-reveal>
                            <h2>Tipologías de proyecto</h2>
                        </header>

                        <div className={styles.focusGrid} data-page-stagger="0.09">
                            {projectFocus.map((item) => (
                                <article key={item.title} className={styles.focusCard}>
                                    <h3>{item.title}</h3>
                                    <p>{item.description}</p>
                                </article>
                            ))}
                        </div>
                        <h2 className={styles.processTitle}>Cómo trabajamos</h2>
                        <dl className={styles.metrics} data-page-stagger="0.08" data-page-y="14">
                            <div className={styles.metric}>
                                <dt>Planificación</dt>
                                <dd>Definición previa de alcance, plazos y secuencia de oficios.</dd>
                            </div>
                            <div className={styles.metric}>
                                <dt>Ejecución</dt>
                                <dd>Seguimiento diario para mantener ritmo de obra y trazabilidad.</dd>
                            </div>
                            <div className={styles.metric}>
                                <dt>Entrega</dt>
                                <dd>Revisión de detalle y cierre documental de cada intervención.</dd>
                            </div>
                        </dl>
                    </Container>
                </section>
            </div>

            <div data-home-surface="dark">
                <FinalCTA />
            </div>
        </div>
    );
}
