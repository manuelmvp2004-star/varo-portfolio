import { BudgetForm } from '@/components/forms/BudgetForm';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
    title: 'Pedir presupuesto',
    description: 'Pide presupuesto para tu reforma, instalación o trabajo de mantenimiento en Lucena y Córdoba. Cuéntanos qué necesitas y dónde.',
    path: '/presupuesto',
});

export default function PresupuestoPage() {
    return <BudgetForm />;
}
