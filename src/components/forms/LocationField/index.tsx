'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { resolveLocation, searchLocations } from '../cartociudad';
import { locationLimit, mapsSearch, type LocationOption } from '../location';
import { coverageZones } from '@/data/service-areas';
import field from '../FormField/FormField.module.scss';
import styles from './LocationField.module.scss';

const Globe = dynamic(() => import('./LocationGlobe').then(module => module.LocationGlobe), { ssr: false });
const listId = 'resultados-ubicacion';
const reference = (option: LocationOption) => `${option.type}:${option.id}`;

interface LocationFieldProps {
    error?: string;
    onLocation: (label: string, selection?: LocationOption) => void;
    coverage?: boolean;
    showCoverage?: boolean;
}

export function LocationField({ error, onLocation, coverage = false, showCoverage = false }: LocationFieldProps) {
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState<LocationOption[]>([]);
    const [selection, setSelection] = useState<LocationOption>();
    const [active, setActive] = useState(-1);
    const [notice, setNotice] = useState('');
    const input = useRef<HTMLInputElement>(null);
    const selectionRequest = useRef(0);
    const skipFocus = useRef(false);

    useEffect(() => {
        if (!open || selection || query.trim().length < 3 || /^\d{0,4}$/.test(query.trim())) return;
        let stale = false;
        const timeout = window.setTimeout(async () => {
            setNotice('Buscando ubicaciones…');
            try {
                const result = await searchLocations(query);
                if (stale) return;
                if (result.status === 'ok') {
                    setOptions(result.items);
                    setNotice(result.items.length ? '' : 'No encontramos esa ubicación. Prueba con la localidad o el código postal.');
                } else {
                    setNotice(result.status === 'invalid' ? 'Revisa la búsqueda o prueba con un código postal de cinco cifras.'
                        : 'El buscador no está disponible en este momento.');
                }
            } catch {
                if (!stale) setNotice('El buscador no está disponible en este momento.');
            }
        }, 330);
        return () => {
            stale = true;
            window.clearTimeout(timeout);
        };
    }, [open, query, selection]);

    async function choose(option: LocationOption) {
        const request = ++selectionRequest.current;
        setNotice('Comprobando ubicación…');
        setOptions([]);
        setActive(-1);
        const verified = await resolveLocation(reference(option)).catch(() => null);
        if (selectionRequest.current !== request) return;
        if (!verified) {
            setOptions([option]);
            setNotice('No se pudo comprobar esa ubicación. Inténtalo otra vez.');
            return;
        }
        setSelection(verified);
        setQuery(verified.label);
        setNotice('');
        setOpen(false);
        onLocation(verified.label, verified);
        skipFocus.current = true;
        input.current?.focus({ preventScroll: true });
        skipFocus.current = false;
    }

    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Escape' && open) {
            event.preventDefault();
            setOpen(false);
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
            if (options.length) {
                const step = event.key === 'ArrowDown' ? 1 : -1;
                setActive(index => index < 0 && step < 0 ? options.length - 1 : (index + step + options.length) % options.length);
            }
        } else if (event.key === 'Enter' && open && options.length) {
            event.preventDefault();
            void choose(options[Math.max(active, 0)]);
        }
    }

    return (
        <div className={styles.location} onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
        }}>
            <div className={field.field}>
                <input
                    ref={input}
                    className={field.input}
                    id="field-localidad"
                    name="localidad"
                    type="text"
                    value={query}
                    placeholder="Lucena, 14900 o una dirección"
                    maxLength={locationLimit}
                    autoComplete="off"
                    role="combobox"
                    aria-expanded={open}
                    aria-controls={open ? listId : undefined}
                    aria-autocomplete="list"
                    aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'field-localidad-error' : undefined}
                    required
                    onFocus={() => { if (!skipFocus.current) setOpen(true); }}
                    onClick={() => setOpen(true)}
                    onKeyDown={onKeyDown}
                    onChange={event => {
                        selectionRequest.current++;
                        if (selection) onLocation('');
                        setQuery(event.target.value);
                        setSelection(undefined);
                        setOptions([]);
                        setNotice('');
                        setActive(-1);
                        setOpen(true);
                    }}
                />
                <label className={field.label} htmlFor="field-localidad">Localidad o CP</label>
                <input type="hidden" name="ubicacion" value={selection ? reference(selection) : ''} />
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" width="17" height="17" aria-hidden="true">
                    <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
                    <circle cx="12" cy="10" r="2.3" />
                </svg>
            </div>
            {error && <p className={field.message} id="field-localidad-error">{error}</p>}
            {!open && selection && !coverage && <a className={styles.maps} target="_blank" rel="noopener noreferrer"
                href={mapsSearch(selection)}>Ver en Google Maps</a>}
            {open && (
                <div className={styles.popover}>
                    <div className={styles.summary} data-coverage-search={coverage || undefined} data-markers={showCoverage || undefined}>
                        <div>
                            <strong>{selection ? 'Ubicación comprobada' : '¿Dónde es el proyecto?'}</strong>
                            <p>{selection?.label ?? 'Busca una localidad, un código postal o una calle con número.'}</p>
                        </div>
                        {!coverage && (
                            <Globe latitude={selection?.latitude} longitude={selection?.longitude}
                                markers={showCoverage ? coverageZones : undefined} />
                        )}
                    </div>
                    <div className={styles.results} id={listId} role="listbox" aria-label="Ubicaciones de CartoCiudad" hidden={!options.length}>
                        {options.map((option, index) => (
                            <button
                                key={reference(option)}
                                id={`${listId}-${index}`}
                                type="button"
                                role="option"
                                tabIndex={-1}
                                aria-selected={index === active}
                                onMouseDown={event => event.preventDefault()}
                                onClick={() => void choose(option)}
                            >
                                <span>{option.label}</span>
                                {option.postalCode && option.postalCode !== option.label && <small>{option.postalCode}</small>}
                            </button>
                        ))}
                    </div>
                    {notice && <p className={styles.notice} role="status">{notice}</p>}
                    <span className={styles.source}>Datos de CartoCiudad · IGN/CNIG</span>
                </div>
            )}
        </div>
    );
}
