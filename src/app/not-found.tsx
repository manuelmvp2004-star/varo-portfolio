import Link from 'next/link';
import { MissingContent } from '@/components/common/NotFound';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { CursorTrail } from '@/components/motion/CursorTrail';
import styles from './NotFound.module.scss';

export const metadata = { title: '404 · Página no encontrada' };

export default function MissingPage() {
    return (
        <main className={styles.page}>
            <CursorTrail />
            <div className={styles.bar}>
                <Link href="/" aria-label="Multiservicios Varo – Inicio">Varo<sup>©</sup></Link>
                <ThemeToggle />
            </div>
            <MissingContent />
        </main>
    );
}
