import Image from 'next/image';
import { useState, type CSSProperties } from 'react';
import { CurtainSequence, ScrollCurtain } from '@/components/motion/CurtainReveal/ScrollCurtain';
import { RouteLink } from '@/components/motion/RouteLink';
import { type ProjectId, stories } from './projectStories';
import styles from './ProjectTrigger.module.scss';

export function ProjectComparison({ id, next, onNext, onReturn }: {
    id: ProjectId;
    next: ProjectId;
    onNext: () => void;
    onReturn: () => void;
}) {
    const project = stories[id];
    const [split, setSplit] = useState(46);
    const [missing, setMissing] = useState(false);

    return (
        <CurtainSequence className={styles.article}>
            <div className={styles.comparison}>
                <div className={styles.visual}>
                    <ScrollCurtain block media>
                        <div className={styles.slider} style={{ '--cut': split + '%' } as CSSProperties}>
                            <Image src={project.image} fill unoptimized alt={project.alt} />
                            {!missing && (
                                <>
                                    <div className={styles.left}>
                                        <Image src={project.construction} fill unoptimized alt={'Simulación de ' + project.title + ' en obra'}
                                            onError={() => setMissing(true)} />
                                    </div>
                                    <span className={styles.before} hidden={split < 25}>En obra</span>
                                    <span className={styles.after} hidden={split > 75}>Acabado</span>
                                    <span aria-hidden="true" className={styles.handle}>
                                        <svg viewBox="0 0 32 32" stroke="currentColor" fill="none" strokeWidth="1.7">
                                            <path d="M12 11 7 16l5 5m8-10 5 5-5 5" />
                                        </svg>
                                    </span>
                                    <input type="range" min="0" max="100" step="1" value={split}
                                        aria-label="Comparar obra y acabado"
                                        aria-valuetext={'En obra ' + split + '%, acabado ' + (100 - split) + '%'}
                                        onChange={event => setSplit(event.target.valueAsNumber)} />
                                </>
                            )}
                        </div>
                    </ScrollCurtain>
                    <p className={styles.hint}>
                        {missing ? 'Acabado simulado. La imagen de obra no está disponible.' : 'Desliza la línea para comparar. Imágenes simuladas.'}
                    </p>
                </div>
                <div className={styles.copy}>
                    <p className={styles.kicker}>{project.title}</p>
                    <h3><ScrollCurtain>{project.headline}</ScrollCurtain></h3>
                    <p><ScrollCurtain delay={80}>{project.idea}</ScrollCurtain></p>
                    <div className={styles.services}>
                        {project.services.map(([slug, label]) => (
                            <RouteLink key={slug} href={'/servicios/' + slug} prefetch={false}>{label}</RouteLink>
                        ))}
                    </div>
                    <RouteLink className={styles.quote} href={'/presupuesto?servicio=' + project.services[0][0]}
                        prefetch={false}>Pedir presupuesto</RouteLink>
                </div>
            </div>
            <div className={styles.end}>
                <button type="button" onClick={onReturn}>Volver a la vista general</button>
                <button type="button" className={styles.next} onClick={onNext}>
                    <span>Siguiente proyecto<strong>{stories[next].title}</strong></span>
                    <Image src={stories[next].image} alt="" width={136} height={90} />
                </button>
            </div>
        </CurtainSequence>
    );
}
