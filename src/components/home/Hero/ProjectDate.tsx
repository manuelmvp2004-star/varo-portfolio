'use client';

import { useEffect, useState } from 'react';
import styles from './Hero.module.scss';

const timeZone = 'Europe/Madrid';
const calendarDate = new Intl.DateTimeFormat('es-ES', { timeZone, day: '2-digit', month: '2-digit' });
const machineDate = new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short' });

export function ProjectDate() {
    const [now, setNow] = useState<Date>();

    useEffect(() => {
        const update = () => setNow(new Date());
        update();
        const timer = setInterval(update, 60_000);
        return () => clearInterval(timer);
    }, []);

    return (
        <time className={styles.projectDate} dateTime={now && machineDate.format(now)}>
            {now && calendarDate.format(now)}
        </time>
    );
}
