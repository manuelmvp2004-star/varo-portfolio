'use client';

import { ProjectTrigger } from '@/components/projects/ProjectTrigger';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/common/Button';
import { useGsapReveal } from '@/hooks/useGsapReveal';
import { stories, type ProjectId } from '@/components/projects/projectStories';
import styles from './FeaturedProjects.module.scss';
import { cn } from '@/lib/utils/cn';

const projects: { id: ProjectId; title: string; description: string; category: string; tags: string[] }[] = [
    {
        id: 'vivienda-centro',
        title: 'Reforma integral de vivienda en zona centro',
        description: 'Redistribución interior, renovación de instalaciones y acabados continuos con control de detalle.',
        category: 'Reformas Interiores',
        tags: ['Pladur técnico', 'Electricidad', 'Pintura interior', 'Aislamiento'],
    },
    {
        id: 'oficina-corporativa',
        title: 'Adecuación técnica de oficina corporativa',
        description: 'Un estudio con sala de reuniones acristalada y luz integrada en el techo de madera.',
        category: 'Mantenimiento y Reforma',
        tags: ['Techos continuos', 'Iluminación', 'Pintura técnica'],
    },
    {
        id: 'fachada-sate',
        title: 'Rehabilitación de fachada con sistema SATE',
        description: 'Mejora de envolvente térmica y acabado exterior con criterios de durabilidad y eficiencia energética.',
        category: 'Aislamiento y Pintura',
        tags: ['SATE', 'Impermeabilización', 'Revestimientos'],
    },
];

interface FeaturedProjectsProps {
    showHeader?: boolean;
    showViewAll?: boolean;
    limit?: number;
    compact?: boolean;
}

export function FeaturedProjects({
    showHeader = true,
    showViewAll = true,
    limit,
    compact = false,
}: FeaturedProjectsProps = {}) {
    const headerRef = useGsapReveal<HTMLDivElement>();
    const gridRef = useGsapReveal<HTMLDivElement>({ stagger: 0.1 });
    const visibleProjects = typeof limit === 'number' ? projects.slice(0, limit) : projects;

    return (
        <section className={cn(styles.section, compact && styles.sectionCompact)} id="proyectos">
            <Container>
                {showHeader && (
                    <div ref={headerRef} className={styles.top}>
                        <SectionHeading
                            title="Trabajos seleccionados"
                            subtitle="Una muestra de intervenciones en viviendas y negocios. Las fotografías son ilustrativas."
                            className="gsap-hidden"
                        />
                        {showViewAll && (
                            <Button href="/proyectos" variant="outline" className={cn(styles.viewAllBtn, 'gsap-hidden')}>
                                Ver proyectos
                            </Button>
                        )}
                    </div>
                )}

                <div ref={gridRef} className={cn(styles.grid, 'gsap-stagger-parent')}>
                    {visibleProjects.map((project) => (
                        <article key={project.id} id={project.id} className={styles.card}>
                            <ProjectTrigger id={project.id} title={project.title} />
                            <div className={styles.imageWrapper}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={stories[project.id].image} alt="" className={styles.image} loading="lazy" />
                                <div className={styles.overlay} />
                                <span className={styles.categoryBadge}>{project.category}</span>
                            </div>
                            <div className={styles.content}>
                                <div className={styles.meta}>
                                    <span>Proyecto conceptual</span>
                                </div>
                                <h3 className={styles.title}>{project.title}</h3>
                                <p className={styles.excerpt}>{project.description}</p>
                                <ul className={styles.tags}>
                                    {project.tags.slice(0, 3).map((tag) => (
                                        <li key={tag} className={styles.tag}>{tag}</li>
                                    ))}
                                    {project.tags.length > 3 && (
                                        <li className={styles.tag}>+{project.tags.length - 3}</li>
                                    )}
                                </ul>
                            </div>
                        </article>
                    ))}
                </div>
            </Container>
        </section>
    );
}
