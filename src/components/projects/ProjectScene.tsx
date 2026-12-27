import Image from 'next/image';
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { type ProjectId, stories, projectOrder } from './projectStories';
import styles from './ProjectTrigger.module.scss';

function Chevron({ back = false }: { back?: boolean }) {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.7" aria-hidden="true">
            <path d={back ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
        </svg>
    );
}

function ProjectIndex({ id, select }: { id: ProjectId; select: (id: ProjectId) => void }) {
    return (
        <nav className={styles.strip} aria-label="Cambiar de proyecto">
            {projectOrder.map(item => (
                <button type="button" key={item} aria-current={item === id ? 'true' : undefined}
                    onClick={() => select(item)} aria-label={'Ver ' + stories[item].title}>
                    <Image src={stories[item].image} alt="" width={84} height={64} />
                </button>
            ))}
        </nav>
    );
}

type SceneProps = {
    id: ProjectId;
    active: number | null;
    inspect: (index: number | null) => void;
    select: (id: ProjectId) => void;
    step: (direction: number) => void;
    compare: () => void;
    dismiss: () => void;
};

export function ProjectScene({ id, active, inspect, select, step, compare, dismiss }: SceneProps) {
    const { image, title, alt, category, focus } = stories[id];
    const { points } = stories[id];
    const point = active === null ? null : points[active];
    const frame = useRef<HTMLDivElement>(null);
    const caption = useRef<HTMLDivElement>(null);
    const touch = useRef<{ x: number; y: number } | null>(null);

    // Keep annotations in image coordinates. Cropped points remain available via Detalles.
    useLayoutEffect(() => {
        const area = frame.current!;
        const text = caption.current!;
        const layout = () => {
            const width = area.clientWidth;
            const height = area.clientHeight;
            const unit = Math.max(width / 360, height / 240);
            const left = Math.min(0, Math.max(width - 360 * unit, width / 2 - focus * unit));
            const top = (height - 240 * unit) / 2;
            area.querySelectorAll('button').forEach((pin, index) => {
                const [x, y] = points[index];
                const px = left + x * unit;
                const py = top + y * unit;
                pin.hidden = px < 28 || px > width - 28 || py < 80 ||
                    py > height - 34 || (py > text.offsetTop - 24 && px < text.offsetWidth + text.offsetLeft + 24);
            });
        };
        const observer = new ResizeObserver(layout);
        observer.observe(area);
        observer.observe(text);
        layout();
        return () => observer.disconnect();
    }, [focus, points, active]);

    return (
        <section className={styles.hero} data-home-surface="dark" aria-label="Vista del proyecto"
            onTouchStart={event => {
                const finger = event.touches[0];
                touch.current = event.touches.length === 1 && !(event.target as Element).closest('button')
                    ? { x: finger.clientX, y: finger.clientY } : null;
            }}
            onTouchMove={event => { if (event.touches.length > 1) touch.current = null; }}
            onTouchEnd={event => {
                const start = touch.current;
                touch.current = null;
                if (!start) return;
                const finger = event.changedTouches[0];
                const dx = finger.clientX - start.x;
                if (Math.abs(dx) > Math.max(55, 1.8 * Math.abs(finger.clientY - start.y))) step(dx < 0 ? 1 : -1);
            }}>
            <div className={styles.frame} ref={frame}>
                <div className={styles.plane} data-zoom={!!point} style={{
                    '--x': (point?.[0] ?? focus) / 3.6 + '%',
                    '--y': (point?.[1] ?? 120) / 2.4 + '%',
                } as CSSProperties}>
                    <Image className={styles.photo} src={image} alt={alt} fill unoptimized loading="eager"
                        fetchPriority="high" draggable={false} />
                    {!point && points.map(([x, y, label], index) => (
                        <button className={styles.pin} key={label} type="button"
                            style={{ left: x / 3.6 + '%', top: y / 2.4 + '%', animationDelay: 430 + index * 110 + 'ms' }}
                            aria-label={'Ampliar ' + label.toLowerCase()} onClick={() => inspect(index)}>
                            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                                <path d="M3 10H17M10 3V17" />
                            </svg>
                            <span aria-hidden="true">{label}</span>
                        </button>
                    ))}
                </div>
            </div>
            <div ref={caption} className={styles.caption}>
                {point && active !== null ? (
                    <>
                        <div className={styles.detail} key={point[2]} aria-live="polite">
                            <p className={styles.kicker}>{title} &nbsp; / &nbsp; Detalle 0{active + 1} de 0{points.length}</p>
                            <h3>{point[2]}</h3>
                            <p>{point[3]}</p>
                        </div>
                        <div className={styles.actions}>
                            <button type="button" className={styles.primary} onClick={() => inspect(null)}>Vista general</button>
                            <button type="button" className={styles.circle} onClick={() => step(-1)} aria-label="Detalle anterior"><Chevron back /></button>
                            <button type="button" className={styles.circle} onClick={() => step(1)} aria-label="Detalle siguiente"><Chevron /></button>
                        </div>
                    </>
                ) : (
                    <>
                        <p className={styles.kicker}>
                            {category} · Imagen conceptual
                        </p>
                        <h2 aria-live="polite"><span>{title}.</span></h2>
                        <div className={styles.actions}>
                            <button type="button" className={styles.primary} onClick={compare}>
                                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="1.6" fill="none" aria-hidden="true">
                                    <path d="M12 2v20M9 5H3v14h6m6 0h6V5h-6" />
                                </svg>
                                Comparar
                            </button>
                            <button type="button" className={styles.glass} onClick={() => inspect(0)}>Detalles</button>
                            <button type="button" className={styles.back} onClick={dismiss}>Volver a proyectos</button>
                        </div>
                    </>
                )}
            </div>
            {!point && <ProjectIndex id={id} select={select} />}
        </section>
    );
}
