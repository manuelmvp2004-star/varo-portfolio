'use client';

import { RouteLink as Link } from '@/components/motion/RouteLink';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { navigation } from '@/data/navigation';
import { CurtainReveal } from '@/components/motion/CurtainReveal';
import { MenuToggle } from './MenuToggle';
import styles from './StaggeredMenu.module.scss';

interface StaggeredMenuProps {
    id: string;
    isOpen: boolean;
    openedWithPointer: boolean;
    surface: string;
    onClose: () => void;
    onCurrentPage?: () => void;
}

export function StaggeredMenu({ id, isOpen, openedWithPointer, surface, onClose, onCurrentPage }: StaggeredMenuProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const unlockScroll = useRef<(() => void) | null>(null);
    const clickedBackdrop = useRef(false);
    const pathname = usePathname();
    const servicesId = useId();
    const [servicesOpen, setServicesOpen] = useState(pathname.startsWith('/servicios/'));

    useEffect(() => () => unlockScroll.current?.(), []);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isOpen) {
            if (!dialog.open) {
                const overflow = document.body.style.overflow;
                document.body.style.overflow = 'hidden';
                unlockScroll.current = () => {
                    document.body.style.overflow = overflow;
                    unlockScroll.current = null;
                };
                closeRef.current?.toggleAttribute('data-initial-pointer-focus', openedWithPointer);
                dialog.showModal();
                if (panelRef.current) panelRef.current.scrollTop = 0;
                // Read the offscreen position before starting the layer transitions.
                panelRef.current?.getBoundingClientRect();
                closeRef.current?.focus({ preventScroll: true });
            }
            delete dialog.dataset.curtainPaused;
            dialog.dataset.expanded = 'true';
            return;
        }

        if (!dialog.open) return;
        delete dialog.dataset.expanded;
        let cancelled = false;
        const sheets = Array.from(dialog.querySelectorAll('[data-menu-sheet]'));
        const visibleTransitions = sheets.flatMap(sheet => sheet.getAnimations());
        void Promise.allSettled(visibleTransitions.map(animation => animation.finished)).then(() => {
            if (cancelled) return;
            dialog.close();
            dialog.dataset.curtainPaused = '';
            unlockScroll.current?.();
        });
        return () => { cancelled = true; };
    }, [isOpen, openedWithPointer]);

    return (
        <dialog
            ref={dialogRef}
            id={id}
            className={styles.dialog}
            data-surface={surface}
            data-curtain-paused=""
            aria-label="Menú de navegación"
            onKeyDown={event => {
                if (event.key === 'Tab') closeRef.current?.removeAttribute('data-initial-pointer-focus');
            }}
            onCancel={event => {
                event.preventDefault();
                onClose();
            }}
            onPointerDown={event => { clickedBackdrop.current = event.target === event.currentTarget; }}
            onClick={event => {
                if (clickedBackdrop.current && event.target === event.currentTarget) onClose();
                clickedBackdrop.current = false;
            }}
        >
            <MenuToggle
                ref={closeRef}
                className={styles.close}
                inDialog
                aria-label="Cerrar menú"
                onBlur={event => event.currentTarget.removeAttribute('data-initial-pointer-focus')}
                onClick={onClose}
            />
            <div className={styles.sheets}>
                <div className={styles.ink} data-menu-sheet aria-hidden="true" />
                <div className={styles.wood} data-menu-sheet aria-hidden="true" />
                <div ref={panelRef} className={styles.panel} data-menu-sheet>
                    <div className={styles.top}>
                        <span className={styles.signature} aria-hidden="true">Varo<sup>©</sup></span>
                    </div>
                    <nav className={styles.nav} aria-label="Navegación principal">
                        <ul>
                            {navigation.map((item, index) => {
                                const isCurrent = pathname === item.href;
                                const isSection = isCurrent || Boolean(item.children && pathname.startsWith(item.href + '/'));
                                const delay = 170 + index * 56;
                                return (
                                    <li key={item.href}>
                                        <div className={styles.row} data-current={isSection ? '' : undefined}>
                                            <Link href={item.href} className={styles.navLink} aria-current={isCurrent ? 'page' : undefined}
                                                onNavigate={event => {
                                                    onClose();
                                                    if (isCurrent && onCurrentPage) {
                                                        event.preventDefault();
                                                        onCurrentPage();
                                                    }
                                                }}>
                                                <CurtainReveal play delay={delay}>{item.label}</CurtainReveal>
                                            </Link>
                                            {item.children && (
                                                <button
                                                    type="button"
                                                    className={styles.servicesToggle}
                                                    aria-expanded={servicesOpen}
                                                    aria-controls={servicesId}
                                                    aria-label={servicesOpen ? 'Ocultar tipos de servicio' : 'Ver tipos de servicio'}
                                                    onClick={() => setServicesOpen(open => !open)}
                                                >
                                                    <CurtainReveal play delay={delay}>
                                                        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                                                            <path d="M4.5 10h11" />
                                                            <path className={styles.toggleBar} d="M10 4.5v11" />
                                                        </svg>
                                                    </CurtainReveal>
                                                </button>
                                            )}
                                        </div>
                                        {item.children && (
                                            <ul className={styles.services} id={servicesId} hidden={!servicesOpen}>
                                                {item.children.map((child, serviceIndex) => (
                                                    <li key={child.href}>
                                                        <Link href={child.href} aria-current={pathname === child.href ? 'page' : undefined} onNavigate={onClose}>
                                                            <CurtainReveal play={servicesOpen} delay={serviceIndex * 32}>
                                                                {child.label}
                                                            </CurtainReveal>
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                    <div className={styles.footer}>
                        <div className={styles.socials}>
                            <p className={styles.socialLabel}>Redes sociales</p>
                            <div className={styles.footerLinks}>
                                <a href="https://www.instagram.com/multiserviciosvaro/" target="_blank" rel="noopener noreferrer">
                                    Instagram
                                </a>
                                <a href="https://www.facebook.com/profile.php?id=61596386832210" target="_blank" rel="noopener noreferrer">
                                    Facebook
                                </a>
                            </div>
                        </div>
                        <div className={styles.footerLinks}>
                            <a href="tel:+34616424271">+34 616 424 271</a>
                            <a href="mailto:info@multiserviciosvaro.com">info@multiserviciosvaro.com</a>
                        </div>
                    </div>
                </div>
            </div>
        </dialog>
    );
}
