'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { getServiceBySlug } from '@/data/services';
import { ContactForm } from '../ContactForm';

function ServiceBudget() {
    const params = useSearchParams();
    const service = getServiceBySlug(params.get('servicio') ?? '');
    const selected = new Set(params.getAll('trabajo'));
    const jobs = service?.features.filter(job => selected.has(job));
    const description = jobs?.length ? 'Me interesa pedir presupuesto para los siguientes trabajos.\n\n' +
        jobs.map(job => '• ' + job).join('\n') + '\n' : undefined;

    return <ContactForm budget key={params.toString()} service={service?.slug} description={description} />;
}

export function BudgetForm() {
    return (
        <Suspense fallback={<ContactForm budget />}>
            <ServiceBudget />
        </Suspense>
    );
}
