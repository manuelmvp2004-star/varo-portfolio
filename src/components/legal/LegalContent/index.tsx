import type { ReactNode } from 'react';
import { RouteLink } from '@/components/motion/RouteLink';
import { legalPages, type LegalPath } from '../legalPages';
import styles from './LegalContent.module.scss';

interface LegalContentProps {
    path: LegalPath;
    title: string;
    description: string;
    notice?: ReactNode;
    sections: { id: string; title: string; body: ReactNode }[];
}

export function LegalContent({ path, title, description, notice, sections }: LegalContentProps) {
    return (
        <article className={styles.article} data-home-surface="light" data-legal-page>
            <header className={styles.header}>
                <div className={styles.inner}>
                    <nav className={styles.tabs} aria-label="Páginas legales">
                        {Object.entries(legalPages).map(([href, label]) => (
                            <RouteLink key={href} href={href} aria-current={href === path ? 'page' : undefined}>
                                {label}
                            </RouteLink>
                        ))}
                    </nav>
                    <h1>{title}</h1>
                    <p className={styles.description}>{description}</p>
                    <p className={styles.updated}>Última actualización · <time dateTime="2026-12-15">15 de diciembre de 2026</time></p>
                </div>
            </header>
            <div className={`${styles.inner} ${styles.layout}`}>
                <aside>
                    <nav className={styles.index} aria-label="Contenido de la página">
                        <p>En esta página</p>
                        <ul>
                            {sections.map(({ id, title }) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}
                        </ul>
                    </nav>
                </aside>
                <div className={styles.copy}>
                    {notice && <p className={styles.notice}>{notice}</p>}
                    {sections.map(({ id, title, body }) => (
                        <section key={id} id={id} aria-labelledby={`${id}-heading`}>
                            <h2 id={`${id}-heading`}>{title}</h2>
                            {body}
                        </section>
                    ))}
                </div>
            </div>
        </article>
    );
}
