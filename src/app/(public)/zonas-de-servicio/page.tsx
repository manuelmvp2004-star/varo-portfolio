import { CoverageExplorer } from './CoverageExplorer';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
    title: 'Zonas de servicio',
    description: 'Consulta dónde trabaja Multiservicios Varo. Cobertura habitual en Lucena, Córdoba capital y Cabra, con desplazamientos según el proyecto.',
    path: '/zonas-de-servicio',
});

export default function ZonasPage() {
    return <CoverageExplorer />;
}
