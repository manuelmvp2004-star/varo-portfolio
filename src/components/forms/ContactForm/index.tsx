'use client';

import { ArrowIcon } from '@/components/common/ArrowIcon';
import { RouteLink as Link } from '@/components/motion/RouteLink';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { FormField } from '../FormField';
import { checkPortrait } from '../checkPortrait';
import { LocationField } from '../LocationField';
import { fieldLimits, propertyOptions, serviceOptions, timingOptions } from '../options';
import { containsVulgarity, languageError } from '../moderation';
import { sendRequest } from '../sendRequest';
import { validateRequest, type RequestErrors } from '../validateRequest';
import { ContactCard, type CardData, type ContactCardHandle } from './ContactCard';
import { preparePhoto } from './preparePhoto';
import styles from '../Form.module.scss';

function readContact(data: FormData): CardData {
    const nombre = String(data.get('nombre') ?? '');
    return {
        nombre: containsVulgarity(nombre) ? '' : nombre,
        telefono: String(data.get('telefono') ?? ''),
        email: String(data.get('email') ?? ''),
        localidad: String(data.get('localidad') ?? ''),
    };
}

function showEnvelopeArea(section: HTMLElement, motion: boolean) {
    if (Math.abs(section.getBoundingClientRect().top) < 2) return;
    section.scrollIntoView({ behavior: motion ? 'smooth' : 'instant', block: 'start' });
    if (!motion) return;

    return new Promise<void>(resolve => {
        const deadline = performance.now() + 580;
        function check(now: number) {
            if (!section.isConnected || Math.abs(section.getBoundingClientRect().top) < 2) {
                resolve();
                return;
            }
            if (now >= deadline) {
                section.scrollIntoView({ behavior: 'instant', block: 'start' });
                resolve();
                return;
            }
            requestAnimationFrame(check);
        }
        requestAnimationFrame(check);
    });
}

export function ContactForm({ budget = false, service, description }: {
    budget?: boolean;
    service?: string;
    description?: string;
}) {
    const [contact, setContact] = useState<CardData>({});
    const [photo, setPhoto] = useState<File>();
    const [photoError, setPhotoError] = useState('');
    const [converting, setConverting] = useState(false);
    const [status, setStatus] = useState<'idle' | 'pending' | 'sent' | 'preview'>('idle');
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState<RequestErrors>({});
    const [showReceipt, setShowReceipt] = useState(false);
    const section = useRef<HTMLElement>(null);
    const card = useRef<ContactCardHandle>(null);
    const receiptTitle = useRef<HTMLHeadingElement>(null);
    const revealReceipt = useCallback(() => setShowReceipt(true), []);
    const complete = status === 'sent' || status === 'preview';
    const pending = status === 'pending';

    useEffect(() => {
        if (!showReceipt || !receiptTitle.current) return;
        const title = receiptTitle.current;
        title.focus({ preventScroll: true });

        const banner = section.current?.querySelector('[data-form-card]');
        const resizing = banner?.getAnimations() ?? [];
        void Promise.allSettled(resizing.map(animation => animation.finished)).then(() => {
            if (!title.isConnected) return;
            const action = title.parentElement?.querySelector('a');
            if (!action) return;
            const actionBottom = action.getBoundingClientRect().bottom;
            const viewportBottom = window.visualViewport?.height ?? window.innerHeight;
            const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
            const titleSpace = title.getBoundingClientRect().top - headerBottom - 8;
            const scroll = Math.min(actionBottom - viewportBottom + 12, titleSpace);
            if (scroll <= 0) return;
            const motion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
            window.scrollBy({ top: scroll, behavior: motion ? 'smooth' : 'instant' });
        });
    }, [showReceipt]);

    useEffect(() => {
        const viewport = window.visualViewport;
        if (!viewport) return;
        // A phone keyboard can cover the lower half without resizing the layout viewport.
        const resize = () => {
            const keyboard = viewport.scale === 1 && viewport.height < window.innerHeight * .78;
            section.current?.toggleAttribute('data-keyboard', keyboard);
            section.current?.toggleAttribute('data-keyboard-short', keyboard && viewport.height < 330);
        };
        resize();
        viewport.addEventListener('resize', resize);
        return () => viewport.removeEventListener('resize', resize);
    }, []);

    async function choosePhoto(file?: File) {
        setPhotoError('');
        if (!file) {
            setPhoto(undefined);
            return;
        }

        setConverting(true);
        try {
            const prepared = await preparePhoto(file);
            const warning = await checkPortrait(prepared);
            if (warning) setPhotoError(warning);
            else setPhoto(prepared);
        } catch {
            setPhotoError('Elige una imagen JPG, PNG o WebP de hasta 5 MB.');
        } finally {
            setConverting(false);
        }
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending || converting || complete) return;
        const form = event.currentTarget;
        const data = new FormData(form);
        setContact(readContact(data));
        const showErrors = (fields: RequestErrors) => {
            setFieldErrors(fields);
            const first = form.elements.namedItem(Object.keys(fields)[0] ?? '');
            if (first instanceof HTMLElement) first.focus();
        };
        const { errors } = validateRequest(data, budget);
        if (Object.keys(errors).length) {
            showErrors(errors);
            setError('Revisa los campos indicados.');
            return;
        }
        if (photo) data.set('foto', photo);
        setError('');
        setFieldErrors({});
        setStatus('pending');
        try {
            const [result] = await Promise.all([
                sendRequest(budget ? 'presupuesto' : 'contacto', data),
                card.current?.faceFront(),
            ]);
            if (result.status !== 'error') {
                const area = section.current;
                if (!area) return;
                const motion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
                const fade = motion && form.animate
                    ? form.animate(
                        [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-12px)' }],
                        { duration: 230, easing: 'ease-out', fill: 'forwards' }
                    ).finished.catch(() => {})
                    : undefined;
                await Promise.all([fade, showEnvelopeArea(area, motion)]);
                if (!area.isConnected) return;
                setStatus(result.status);
                return;
            }
            if (result.fields) requestAnimationFrame(() => showErrors(result.fields ?? {}));
            setError(result.message);
        } catch {
            setError('No hemos podido confirmar el envío. Comprueba tu conexión e inténtalo de nuevo.');
        }
        setStatus('idle');
    }

    return (
        <section
            ref={section}
            className={styles.page}
            data-home-surface="split"
            data-complete={complete}
            data-delivered={showReceipt}
            data-photo-note={photo || photoError ? '' : undefined}
            aria-labelledby="request-title"
        >
            <ContactCard
                ref={card}
                contact={contact}
                photo={photo}
                onPhoto={choosePhoto}
                photoError={photoError}
                converting={converting}
                disabled={pending || complete}
                complete={complete}
                onEnvelopeEnd={revealReceipt}
            />
            <div className={styles.panel}>
                {complete ? (
                    <div className={styles.receipt} role="status" inert={!showReceipt} data-visible={showReceipt}>
                        {status === 'preview' && <p className={styles.preview}>Vista previa local · No se ha enviado ningún correo.</p>}
                        <svg viewBox="0 0 56 56" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                            <circle cx="28" cy="28" r="26" />
                            <path d="m16 28 8 8 16-17" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <h1 className={styles.title} id="request-title" tabIndex={-1} ref={receiptTitle}>
                            {budget ? 'Presupuesto solicitado.' : 'Mensaje enviado.'}
                        </h1>
                        <p>Gracias por confiar en Varo. Nos pondremos en contacto contigo para hablar de tu {budget ? 'proyecto' : 'consulta'}.</p>
                        <Link className={styles.cta} href="/">Volver al inicio <span aria-hidden="true"><ArrowIcon /></span></Link>
                    </div>
                ) : (
                    <form
                        method="post"
                        onSubmit={submit}
                        onChange={event => {
                            setContact(readContact(new FormData(event.currentTarget)));
                            const target = event.target;
                            if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement)) return;
                            const { name } = target;
                            if (name === 'nombre' && containsVulgarity(target.value)) {
                                setFieldErrors(previous => ({ ...previous, nombre: languageError }));
                            } else if (fieldErrors[name as keyof RequestErrors]) {
                                setFieldErrors(previous => ({ ...previous, [name]: undefined }));
                            }
                        }}
                        noValidate
                        aria-busy={pending}
                        className={styles.form}
                    >
                        <div className={styles.intro}>
                            <h1 id="request-title" className={styles.title}>{budget ? 'Pide presupuesto.' : 'Hablemos.'}</h1>
                            {budget ? (
                                <p>Cuéntanos qué necesitas. Sin compromiso.</p>
                            ) : (
                                <div className={styles.channels}>
                                    <a href="tel:+34616424271">+34 616 424 271</a>
                                    <a href="mailto:info@multiserviciosvaro.com">info@multiserviciosvaro.com</a>
                                    <p>Lucena, Córdoba · Lunes a viernes de 08:00 a 18:00</p>
                                </div>
                            )}
                        </div>
                        <fieldset disabled={pending} className={styles.group}>
                            <legend><span>01</span> Tus datos</legend>
                            <div className={styles.grid}>
                                <FormField name="nombre" label="Nombre y apellidos" autoComplete="name" required maxLength={fieldLimits.nombre} error={fieldErrors.nombre} />
                                <FormField name="telefono" label="Teléfono" type="tel" autoComplete="tel" maxLength={fieldLimits.telefono} required error={fieldErrors.telefono} />
                                <FormField name="email" label="Correo electrónico" type="email" autoComplete="email" required maxLength={fieldLimits.email} error={fieldErrors.email} />
                                <LocationField error={fieldErrors.localidad} showCoverage={!budget} onLocation={label => {
                                    setContact(previous => ({ ...previous, localidad: label }));
                                    setFieldErrors(previous => ({ ...previous, localidad: undefined }));
                                }} />
                            </div>
                        </fieldset>
                        <fieldset disabled={pending} className={styles.group}>
                            <legend><span>02</span> {budget ? 'Tu proyecto' : 'Tu consulta'}</legend>
                            <div className={styles.grid}>
                                <FormField name="servicio" label="Tipo de servicio" type="select" options={serviceOptions} defaultValue={service} required className={styles.wide} error={fieldErrors.servicio} />
                                <FormField name="tipoInmueble" label="Inmueble (opcional)" type="select" options={propertyOptions} error={fieldErrors.tipoInmueble} />
                                <FormField name="timing" label={budget ? '¿Para cuándo?' : '¿Para cuándo? (opcional)'} type="select"
                                    options={timingOptions} required={budget} error={fieldErrors.timing} />
                                <FormField
                                    name="descripcion"
                                    defaultValue={description}
                                    label={budget ? 'Cuéntanos tu idea' : '¿Cómo podemos ayudarte?'}
                                    placeholder={budget ? 'Metros aproximados, estado actual, acabados…' : 'Escribe tu mensaje…'}
                                    type="textarea"
                                    maxLength={fieldLimits.descripcion}
                                    className={styles.wide}
                                    error={fieldErrors.descripcion}
                                    required
                                />
                            </div>
                        </fieldset>
                        <input type="text" name="website" tabIndex={-1} className={styles.trap} aria-hidden="true" autoComplete="off" />
                        <div className={styles.actions}>
                            <p className={styles.privacyNote}>Varo usa tus datos para gestionar tu solicitud y responderte.</p>
                            <FormField
                                name="privacidad"
                                label={<>He leído la <a href="/politica-de-privacidad" target="_blank" rel="noopener">política de privacidad</a>.</>}
                                type="checkbox"
                                error={fieldErrors.privacidad}
                                required
                            />
                            {error && <p role="alert" className={styles.error}>{error}</p>}
                            <button type="submit" className={styles.cta} disabled={pending || converting}>
                                {pending ? 'Enviando…' : budget ? 'Solicitar presupuesto' : 'Enviar mensaje'}
                                <span aria-hidden="true"><ArrowIcon /></span>
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </section>
    );
}
