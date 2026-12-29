import { ContactForm } from '@/components/forms/ContactForm';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
    title: 'Contacto',
    description: 'Contacta con Multiservicios Varo para resolver dudas o solicitar una visita de valoración en Lucena y Córdoba.',
    path: '/contacto',
});

export default function ContactoPage() {
    return <ContactForm />;
}
