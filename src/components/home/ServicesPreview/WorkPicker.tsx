'use client';

import { useState } from 'react';
import { RouteLink } from '@/components/motion/RouteLink';
import SnowCap from '@/components/common/SnowCap/SnowCap';
import styles from './WorkPicker.module.scss';

export function WorkPicker({ slug, jobs, tip }: { slug: string; jobs: string[]; tip: string }) {
    const [selected, setSelected] = useState<string[]>([]);
    const query = new URLSearchParams({ servicio: slug });
    selected.forEach(job => query.append('trabajo', job));

    return (
        <div className={styles.picker}>
            <fieldset>
                <legend>¿Qué necesitas?</legend>
                <p>Marca los trabajos que quieras incluir en el presupuesto.</p>
                {jobs.map(job => (
                    <label className={styles.job} key={job}>
                        <input type="checkbox" checked={selected.includes(job)} onChange={event => {
                            const checked = event.target.checked;
                            setSelected(previous => checked ? [...previous, job] : previous.filter(item => item !== job));
                        }} />
                        <span>{job}</span>
                    </label>
                ))}
            </fieldset>
            <div className={styles.actions}>
                <SnowCap depth={9} cover={0.45} buildTime={3.5} theme="light">
                    <RouteLink prefetch={false} className={styles.action} href={'/presupuesto?' + query}>Pedir presupuesto</RouteLink>
                </SnowCap>
                <span role="status">{selected.length > 0 && (selected.length === 1 ? '1 trabajo seleccionado' : selected.length + ' trabajos seleccionados')}</span>
            </div>
            <p className={styles.tip}>{tip}</p>
        </div>
    );
}
