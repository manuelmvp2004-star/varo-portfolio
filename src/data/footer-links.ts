import type { FooterLinkGroup } from '@/types';
import { serviceLinks } from './services';

export const footerLinks: FooterLinkGroup[] = [
    {
        title: 'Servicios',
        links: serviceLinks,
    },
    {
        title: 'Empresa',
        links: [
            { label: 'Inicio', href: '/' },
            { label: 'Quiénes Somos', href: '/empresa' },
            { label: 'Proyectos', href: '/proyectos' },
            { label: 'Zonas de Servicio', href: '/zonas-de-servicio' },
        ],
    },
];
