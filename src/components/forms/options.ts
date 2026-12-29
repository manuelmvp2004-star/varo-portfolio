import { services } from '@/data/services';
import { locationLimit } from './location';

export const serviceOptions = [
    ...services.map(service => ({ value: service.slug, label: service.title })),
    { value: 'otro', label: 'Otro / Consulta general' },
];

export const timingOptions = [
    { value: 'urgente', label: 'Lo antes posible' },
    { value: '1mes', label: 'En el próximo mes' },
    { value: '3meses', label: 'En los próximos 3 meses' },
    { value: 'indefinido', label: 'Sin fecha prevista' },
];

export const propertyOptions = [
    { value: 'vivienda', label: 'Vivienda' },
    { value: 'local', label: 'Local comercial' },
    { value: 'oficina', label: 'Oficina' },
    { value: 'comunidad', label: 'Comunidad de vecinos' },
    { value: 'otro', label: 'Otro' },
];

export const fieldLimits = {
    nombre: 100,
    telefono: 24,
    email: 254,
    localidad: locationLimit,
    descripcion: 2500,
};
