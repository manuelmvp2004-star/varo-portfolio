'use client';

import { ArrowIcon } from '@/components/common/ArrowIcon';
import { useState } from 'react';
import { LocationField } from '@/components/forms/LocationField';
import { LocationGlobe } from '@/components/forms/LocationField/LocationGlobe';
import type { LocationOption } from '@/components/forms/location';
import { coverageZones as zones } from '@/data/service-areas';
import { RouteLink } from '@/components/motion/RouteLink';
import styles from './Zonas.module.scss';



type Zone = typeof zones[number];

function coveredZone(location: LocationOption) {
    return zones.find(zone => {
        if (location.type === 'municipio') return location.id === zone.id;
        if (location.type === 'codpost') return zone.codes.some(code => code === location.postalCode);
        return location.province === 'Córdoba' && location.municipality === zone.city;
    });
}

export function CoverageExplorer() {
    const [activeZone, setActiveZone] = useState<Zone>();
    const [selection, setSelection] = useState<LocationOption>();
    const [searchVersion, setSearchVersion] = useState(0);
    const regular = selection ? coveredZone(selection) : activeZone;
    const destination = regular ?? selection;

    return (
        <section className={styles.page} data-home-surface="light" aria-labelledby="coverage-title">
            <div className={styles.intro}>
                <p className={styles.seat}>Sede en Lucena, Córdoba</p>
                <h1 id="coverage-title">Zonas de servicio.</h1>
                <p>Consulta dónde hacemos reformas y mantenimiento.</p>
            </div>
            <div className={styles.layout}>
                <div className={styles.map}>
                    <LocationGlobe
                        className={styles.globe}
                        orbital
                        markers={zones}
                        latitude={destination?.latitude}
                        longitude={destination?.longitude}
                    />
                </div>
                <div className={styles.details}>
                    <section className={styles.search} aria-labelledby="coverage-search">
                        <h2 id="coverage-search">¿Dónde es tu proyecto?</h2>
                        <LocationField key={searchVersion} coverage onLocation={(_, location) => {
                            setSelection(location);
                            setActiveZone(undefined);
                        }} />
                        <div className={styles.result} aria-live="polite">
                            {destination && (
                                <>
                                    <p className={styles.status} data-regular={Boolean(regular)}>
                                        {regular ? 'Cobertura habitual' : 'Disponibilidad bajo consulta'}
                                    </p>
                                    <h3>{selection?.label ?? activeZone?.label}</h3>
                                    <p>{regular ? 'Cuéntanos qué necesitas y te confirmamos las fechas para tu obra.'
                                        : 'Podemos estudiar el desplazamiento según el tipo de trabajo y las fechas.'}</p>
                                    <RouteLink className={styles.action} href={regular ? '/presupuesto' : '/contacto'}>
                                        {regular ? 'Pedir presupuesto' : 'Consultar disponibilidad'} <span aria-hidden="true"><ArrowIcon /></span>
                                    </RouteLink>
                                </>
                            )}
                        </div>
                    </section>
                    <section className={styles.coverage} aria-labelledby="coverage-main">
                        <h2 id="coverage-main">Cobertura habitual</h2>
                        <ul>
                            {[...zones].reverse().map(zone => (
                                <li key={zone.id}>
                                    <button type="button" aria-pressed={regular?.id === zone.id} onClick={() => {
                                        setSelection(undefined);
                                        setActiveZone(zone);
                                        setSearchVersion(previous => previous + 1);
                                    }}>
                                        <span>{zone.label}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <p>Para otras localidades, consultamos cada desplazamiento antes de confirmar el trabajo.</p>
                    </section>
                </div>
            </div>
        </section>
    );
}
