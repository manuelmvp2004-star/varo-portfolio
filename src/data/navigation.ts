import type { NavItem } from '@/types';
import { serviceLinks } from './services';

export const navigation: NavItem[] = [
    { label: 'Inicio', href: '/' },
    { label: 'Empresa', href: '/empresa' },
    {
        label: 'Servicios',
        href: '/servicios',
        children: serviceLinks,
    },
    { label: 'Proyectos', href: '/proyectos' },
    { label: 'Zonas', href: '/zonas-de-servicio' },
    { label: 'Contacto', href: '/contacto' },
];

export const ctaButton = {
    label: 'Pedir Presupuesto',
    href: '/presupuesto',
};
