import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import { locationReference } from './location';
import { containsVulgarity, languageError } from './moderation';
import { fieldLimits, propertyOptions, serviceOptions, timingOptions } from './options';

type FieldName = keyof typeof fieldLimits | 'servicio' | 'timing' | 'tipoInmueble' | 'privacidad';
export type RequestErrors = Partial<Record<FieldName, string>>;

const requestFields = new Set([
    ...Object.keys(fieldLimits), 'ubicacion', 'servicio', 'timing', 'tipoInmueble', 'privacidad', 'website', 'foto',
]);

export function validFormShape(form: FormData) {
    if (!(form instanceof FormData) || form.get('website') !== '') return false;
    const seen = new Set<string>();
    for (const [name, value] of form) {
        if (seen.has(name) || !requestFields.has(name)) return false;
        if (name === 'foto' ? !(value instanceof File) : typeof value !== 'string') return false;
        seen.add(name);
    }
    return true;
}

function read(form: FormData, name: string, limit: number) {
    const entries = form.getAll(name);
    const raw = entries[0];
    if (entries.length !== 1 || typeof raw !== 'string' || raw.length > limit) return '';
    const singleLine = name === 'descripcion' ? raw.replace(/[\r\n\t]/g, '') : raw;
    if (/[\p{Cc}\p{Bidi_Control}\p{Zl}\p{Zp}]/u.test(singleLine)) return '';
    return raw.normalize('NFC').trim();
}

function emailDomain(email: string) {
    const [local, domain, extra] = email.split('@');
    if (extra !== undefined || !local || local.length > 64 || local.includes('..')
        || !/^[a-z\d_+%-]+(?:\.[a-z\d_+%-]+)*$/i.test(local) || !domain) return;
    const labels = domain.split('.');
    if (labels.length < 2 || !/^[a-z]{2,63}$/i.test(labels.at(-1) ?? '')) return;
    if (labels.every(label => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(label))) return domain.toLowerCase();
}

export function validateRequest(form: FormData, budget: boolean) {
    const errors: RequestErrors = {};
    const nombre = read(form, 'nombre', fieldLimits.nombre);
    const telefono = read(form, 'telefono', fieldLimits.telefono);
    const email = read(form, 'email', fieldLimits.email);
    const localidad = read(form, 'localidad', fieldLimits.localidad);
    const descripcion = read(form, 'descripcion', fieldLimits.descripcion);
    const ubicacion = read(form, 'ubicacion', 95);
    const domain = emailDomain(email);
    const phone = /^\+?[\d ().-]+$/.test(telefono)
        ? parsePhoneNumberFromString(/^00/.test(telefono) ? telefono.replace(/^00/, '+') : telefono, { defaultCountry: 'ES', extract: false })
        : undefined;
    const servicio = serviceOptions.find(item => item.value === read(form, 'servicio', 60))?.label;
    const timingValues = form.getAll('timing');
    const propertyValues = form.getAll('tipoInmueble');
    const plazo = timingOptions.find(item => item.value === read(form, 'timing', 25))?.label;
    const inmueble = propertyOptions.find(item => item.value === read(form, 'tipoInmueble', 25))?.label;

    if (!/^[\p{L}\p{M}][\p{L}\p{M} .’'-]+$/u.test(nombre)) errors.nombre = 'Escribe tu nombre con letras.';
    if (!phone?.isValid()) errors.telefono = 'Introduce un teléfono válido. Usa + y el prefijo si es internacional.';
    if (!domain) errors.email = 'Introduce un correo con un formato válido.';
    if (!localidad || !locationReference(ubicacion)) errors.localidad = 'Elige una localidad, un código postal o una dirección de la lista.';
    if (!descripcion) {
        errors.descripcion = 'Escribe un mensaje sobre lo que necesitas.';
    }
    if (!servicio) errors.servicio = 'Selecciona el tipo de servicio.';
    if (budget && !plazo) errors.timing = 'Indica para cuándo lo necesitas.';
    else if (!plazo && (timingValues.length > 1 || (timingValues.length === 1 && timingValues[0] !== ''))) {
        errors.timing = 'Selecciona un plazo de la lista.';
    }
    if (!inmueble && (propertyValues.length > 1 || (propertyValues.length === 1 && propertyValues[0] !== ''))) {
        errors.tipoInmueble = 'Selecciona un tipo de inmueble de la lista.';
    }
    if (read(form, 'privacidad', 2) !== 'on') errors.privacidad = 'Marca la casilla tras leer la política de privacidad.';

    for (const [field, content] of Object.entries({ nombre, email, localidad, descripcion })) {
        if (containsVulgarity(content)) errors[field as FieldName] = languageError;
    }

    return {
        errors, nombre, telefono: phone?.number ?? telefono, email, domain, ubicacion, descripcion, servicio, plazo, inmueble,
    };
}
