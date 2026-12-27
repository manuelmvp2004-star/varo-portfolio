'use client';

import { RouteLink as Link } from '@/components/motion/RouteLink';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { useHomeIntro } from '@/components/motion/HomeIntroContext';
import { useHeaderScroll } from '@/hooks/useHeaderScroll';
import { StaggeredMenu } from '../StaggeredMenu';
import { MenuToggle } from '../StaggeredMenu/MenuToggle';
import { ThemeToggle } from '../ThemeToggle';
import { isLegalPath } from '@/components/legal/legalPages';
import styles from './Header.module.scss';

const clockFormatter = new Intl.DateTimeFormat('es-ES', {
    timeZone: 'Europe/Madrid',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
});

function LucenaClock() {
    const [now, setNow] = useState<Date>();
    useEffect(() => {
        const tick = () => setNow(new Date());
        tick();
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
    }, []);

    return <time className={styles.clock} dateTime={now?.toISOString()}>{now && clockFormatter.format(now)}</time>;
}

export function HomeHeader() {
    const pathname = usePathname();
    const headerRef = useRef<HTMLElement>(null);
    const { isReadyForReveals, isFormRoute, isHomeRoute } = useHomeIntro();
    const scrolled = useHeaderScroll(18);
    const editorial = isLegalPath(pathname) || pathname === '/empresa' || pathname === '/zonas-de-servicio' || pathname.startsWith('/servicios');
    const [surface, setSurface] = useState(
        isFormRoute ? 'split' : isHomeRoute ? 'hero' : editorial ? 'light' : 'dark',
    );

    useEffect(() => {
        const header = headerRef.current;
        if (!header) return;
        const surfaces = [...document.querySelectorAll<HTMLElement>('[data-home-surface], main .section--dark')].reverse();
        const requestCard = isFormRoute ? document.querySelector<HTMLElement>('[data-form-card]') : null;
        const stackedForm = window.matchMedia('(max-width: 860px)');
        let observer: IntersectionObserver | undefined;

        const watch = () => {
            observer?.disconnect();
            const sample = Math.floor(header.offsetHeight / 2);
            const update = () => {
                const active = surfaces.find(section => {
                    const { top, bottom } = section.getBoundingClientRect();
                    return top <= sample && bottom > sample;
                });
                if (active?.dataset.homeSurface === 'split' && stackedForm.matches && requestCard
                    && requestCard.getBoundingClientRect().bottom <= sample) {
                    setSurface('light');
                    return;
                }
                setSurface(active?.id === 'inicio-portada' ? 'hero'
                    : active?.dataset.homeSurface ?? (active?.classList.contains('section--dark') ? 'dark' : 'light'));
            };
            update();
            observer = new IntersectionObserver(update, {
                rootMargin: `-${sample}px 0px -${Math.max(0, window.innerHeight - sample - 1)}px 0px`,
            });
            surfaces.forEach(section => observer?.observe(section));
            if (requestCard) observer.observe(requestCard);
        };
        watch();
        window.addEventListener('resize', watch);
        return () => {
            window.removeEventListener('resize', watch);
            observer?.disconnect();
        };
    }, [isFormRoute, pathname]);

    return (
        <HeaderBar headerRef={headerRef} surface={surface} home={isHomeRoute} ready={isReadyForReveals}>
            {(surface === 'hero' || (surface === 'split' && !scrolled)) && (
                <div className={styles.location}>
                    <span className={styles.seat}>Sede en Lucena</span>
                    <LucenaClock />
                </div>
            )}
        </HeaderBar>
    );
}

export function HeaderBar({ headerRef, surface, home, ready = true, children, onReturnToProjects }: {
    headerRef?: Ref<HTMLElement>;
    surface: string;
    home?: boolean;
    ready?: boolean;
    children?: ReactNode;
    onReturnToProjects?: () => void;
}) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [menuOpenedWithPointer, setMenuOpenedWithPointer] = useState(false);
    const menuId = onReturnToProjects ? 'menu-varo-proyecto' : 'menu-varo';

    return (
        <>
            <header
                ref={headerRef}
                className={styles.homeHeader}
                data-home-intro-target={home ? 'header' : undefined}
                data-surface={surface}
            >
                <div className={styles.inner}>
                    <Link
                        href="/"
                        className={styles.homeLogo}
                        aria-label="Multiservicios Varo – Inicio"
                    >
                        Varo<sup aria-hidden="true">©</sup>
                    </Link>
                    {children}
                    <div className={styles.homeActions}>
                        <ThemeToggle />
                        <MenuToggle
                            className={styles.homeMenu}
                            ready={ready}
                            aria-label="Menú"
                            aria-haspopup="dialog"
                            aria-expanded={menuOpen}
                            aria-controls={menuId}
                            onClick={event => {
                                setMenuOpenedWithPointer(event.detail > 0);
                                setMenuOpen(true);
                            }}
                        />
                    </div>
                </div>
            </header>
            <StaggeredMenu id={menuId} isOpen={menuOpen} openedWithPointer={menuOpenedWithPointer}
                surface={surface} onClose={() => setMenuOpen(false)} onCurrentPage={onReturnToProjects} />
        </>
    );
}
