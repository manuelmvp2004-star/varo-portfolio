'use server';

import { Resolver } from 'node:dns/promises';
import { createTransport } from 'nodemailer';
import { createActionLimit } from './actionLimit.server';
import { resolveLocation } from './cartociudad';
import { inspectPortrait, portraitError, validPortraitFile } from './portrait.server';
import { requestMessage } from './requestMessage';
import { validFormShape, validateRequest, type RequestErrors } from './validateRequest';

type Result = { status: 'sent' | 'preview' } | { status: 'error'; message: string; fields?: RequestErrors };

const allowSubmission = createActionLimit(75, 4, 5 * 60_000);
const dns = new Resolver({ timeout: 1600, tries: 1 });

async function acceptsMail(domain: string) {
    try {
        const servers = await dns.resolveMx(domain);
        if (servers.length) return servers.some(server => server.exchange && server.exchange !== '.');
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOTFOUND') return false;
        if ((error as NodeJS.ErrnoException).code !== 'ENODATA') throw error;
    }

    return await Promise.any([dns.resolve4(domain), dns.resolve6(domain)]).then(
        addresses => addresses.length > 0,
        (error: AggregateError) => {
            if (error.errors.every((item: NodeJS.ErrnoException) => item.code === 'ENOTFOUND' || item.code === 'ENODATA')) return false;
            throw error;
        }
    );
}

export async function sendRequest(kind: 'presupuesto' | 'contacto', form: FormData): Promise<Result> {
    const invalid: Result = { status: 'error', message: 'Revisa tus datos, el servicio y el mensaje antes de enviar.' };
    if ((kind !== 'presupuesto' && kind !== 'contacto') || !validFormShape(form)) return invalid;
    const file = form.get('foto');
    if (file !== null && !validPortraitFile(file)) return invalid;

    const budget = kind === 'presupuesto';
    const { errors, nombre, telefono, email, domain, ubicacion, descripcion, servicio, plazo, inmueble } = validateRequest(form, budget);
    if (Object.keys(errors).length || !domain || !servicio) return { ...invalid, fields: errors };
    if (!await allowSubmission([email.toLowerCase(), telefono])) {
        return { status: 'error', message: 'Has hecho varios intentos seguidos. Espera unos minutos antes de volver a enviar.' };
    }

    const [location, mailDomain] = await Promise.allSettled([resolveLocation(ubicacion), acceptsMail(domain)]);
    if (location.status === 'rejected') return { status: 'error', message: 'No hemos podido comprobar la ubicación. Inténtalo de nuevo.' };
    if (!location.value) return { ...invalid, fields: { localidad: 'Vuelve a elegir una ubicación válida de la lista.' } };
    if (mailDomain.status === 'rejected') return { status: 'error', message: 'No hemos podido comprobar el dominio del correo. Inténtalo de nuevo.' };
    if (!mailDomain.value) return { ...invalid, fields: { email: 'Ese dominio no parece admitir correo. Revisa la dirección.' } };
    const { label, postalCode } = location.value;
    const localidad = postalCode && label !== postalCode ? `${label} · ${postalCode}` : label;

    let portrait: Buffer | undefined;
    if (file !== null) {
        const inspected = await inspectPortrait(file);
        if (inspected.status !== 'ok') return { status: 'error', message: portraitError(inspected.status) };
        portrait = inspected.image;
    }

    const { SMTP_HOST, SMTP_PORT = '465', SMTP_USER, SMTP_PASSWORD, SMTP_FROM, VARO_INBOX } = process.env;
    const unavailable: Result = {
        status: 'error',
        message: 'No hemos podido enviar tu solicitud. Inténtalo de nuevo o llámanos al 616 424 271.',
    };
    const preview = process.env.NODE_ENV === 'development' && !SMTP_HOST;
    const message = {
        from: SMTP_FROM || SMTP_USER || 'varo@example.invalid',
        to: VARO_INBOX || 'pruebas@example.invalid',
        ...requestMessage({
            subject: `${budget ? 'Solicitud de presupuesto' : 'Consulta'} · ${servicio}`,
            nombre, email, telefono, localidad, descripcion, servicio, portrait,
            plazo, inmueble,
        }),
    };

    try {
        if (preview) {
            // Assemble the complete MIME message in memory only. No disk or network.
            await createTransport({ streamTransport: true, buffer: true }).sendMail(message);
            return { status: 'preview' };
        }
        if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD || !VARO_INBOX) return unavailable;
        const mail = createTransport({
            host: SMTP_HOST,
            port: Number(SMTP_PORT),
            secure: SMTP_PORT === '465',
            requireTLS: true,
            auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
            connectionTimeout: 10_000,
            greetingTimeout: 10_000,
            socketTimeout: 20_000,
        });
        const result = await mail.sendMail(message);
        return result.accepted.length && !result.rejected.length ? { status: 'sent' } : unavailable;
    } catch {
        return unavailable;
    }
}
