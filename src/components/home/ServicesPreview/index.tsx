'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { services } from '@/data/services';
import type { Service } from '@/types';
import { RouteLink } from '@/components/motion/RouteLink';
import { ScrollCurtain } from '@/components/motion/CurtainReveal/ScrollCurtain';
import SnowCap from '@/components/common/SnowCap/SnowCap';
import { WorkPicker } from './WorkPicker';
import styles from './ServicesPreview.module.scss';

function normalize(text: string) {
    return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

const catalog = services.map((service, index) => ({
    ...service,
    number: String(index + 1).padStart(2, '0'),
    search: normalize([service.title, service.description, ...service.features, service.keywords].join(' ')),
}));

function ServicePhoto({ service }: { service: Service }) {
    const [last, setLast] = useState(service);
    const changing = last !== service;
    return (
        <>
            {changing && <Image src={'/images/' + last.image + '.webp'} fill unoptimized alt="" className={styles.photo} />}
            <Image key={service.slug} src={'/images/' + service.image + '.webp'} fill unoptimized loading="eager"
                alt={service.alt} className={styles.photo}
                onLoad={event => {
                    if (!changing) return;
                    if (matchMedia('(prefers-reduced-motion: reduce)').matches) setLast(service);
                    else event.currentTarget.dataset.change = '';
                }}
                onAnimationEnd={() => setLast(service)} />
        </>
    );
}

export function ServicesPreview() {
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState('');
    const input = useRef<HTMLInputElement>(null);
    const start = useRef<{ x: number; y: number } | null>(null);
    const words = normalize(query).split(/[^a-z0-9]+/).filter(word => word && !['de', 'del', 'el', 'la', 'los', 'las', 'un', 'una', 'y'].includes(word));
    const results = catalog.filter(service => words.every(word => service.search.includes(word)));
    const current = results.find(item => item.slug === selected) ?? results[0];

    function step(direction: number) {
        const index = results.indexOf(current);
        setSelected(results[(index + direction + results.length) % results.length].slug);
    }

    function reset() {
        setQuery('');
        setSelected('');
        input.current?.focus();
    }

    return (
        <section className={styles.explorer} aria-labelledby="servicios">
            <div className={styles.heading}>
                <h1 id="servicios"><ScrollCurtain>Servicios.</ScrollCurtain></h1>
                <div className={styles.search} role="search">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                        <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
                    </svg>
                    <input type="search" aria-label="Buscar un trabajo" placeholder="Buscar gotelé, termos, canalones…" value={query} ref={input}
                        onChange={event => { setQuery(event.target.value); setSelected(''); }}
                        onKeyDown={event => { if (event.key === 'Escape') reset(); }} />
                    {query && <button type="button" onClick={reset}>Borrar</button>}
                </div>
            </div>
            <span className={styles.sr} role="status">{results.length === 1 ? '1 servicio' : results.length + ' servicios'}</span>
            {current ? (
                <div className={styles.body}>
                    <div className={styles.stage} data-home-surface="dark"
                        onTouchStart={event => {
                            const touch = event.touches[0];
                            start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
                        }}
                        onTouchCancel={() => { start.current = null; }}
                        onTouchEnd={event => {
                            if (!start.current || results.length < 2) return;
                            const touch = event.changedTouches[0];
                            const dx = touch.clientX - start.current.x;
                            const dy = touch.clientY - start.current.y;
                            start.current = null;
                            if (Math.abs(dx) > 46 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
                        }}>
                        <ServicePhoto service={current} />
                        <div className={styles.caption}>
                            <span>Imagen conceptual</span>
                            {results.length > 1 && <div className={styles.controls}>
                                <button type="button" aria-label="Servicio anterior" onClick={() => step(-1)}>
                                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m12 4-6 6 6 6" /></svg>
                                </button>
                                <button type="button" aria-label="Servicio siguiente" onClick={() => step(1)}>
                                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m8 4 6 6-6 6" /></svg>
                                </button>
                            </div>}
                        </div>
                        <div className={styles.summary} aria-live="polite" aria-atomic="true">
                            <div key={current.slug} className={styles.reveal}>
                                <h2>{current.title}</h2>
                                <p>{current.description}</p>
                            </div>
                        </div>
                        <div className={styles.actions}>
                            <SnowCap depth={10} cover={0.55} buildTime={3.5}>
                                <RouteLink href={'/servicios/' + current.slug} className={styles.view}>Ver trabajos</RouteLink>
                            </SnowCap>
                            {results.length > 1 && <RouteLink href={'/presupuesto?servicio=' + current.slug} className={styles.quote}>Pedir presupuesto</RouteLink>}
                        </div>
                    </div>
                    {results.length === 1 ? (
                        <WorkPicker key={current.slug} slug={current.slug} jobs={current.features} tip={current.tip} />
                    ) : (
                        <nav className={styles.list} aria-label="Especialidades">
                            {results.map(item => (
                                <RouteLink key={item.slug} className={styles.row} href={'/servicios/' + item.slug}
                                    data-active={current === item || undefined}
                                    onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(item.slug); }}
                                    onFocus={() => setSelected(item.slug)}>
                                    <small>{item.number}</small>
                                    <span>{item.shortTitle}</span>
                                    <i aria-hidden="true" />
                                </RouteLink>
                            ))}
                        </nav>
                    )}
                </div>
            ) : (
                <div className={styles.empty}>
                    <h2>No encontramos ese trabajo.</h2>
                    <p>Prueba con «canalones» o «termo», o cuéntanos qué necesitas.</p>
                    <button onClick={reset} type="button">Ver todos los servicios</button>
                    <RouteLink href="/contacto">Hacer una consulta</RouteLink>
                </div>
            )}
        </section>
    );
}
