import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useImperativeHandle, useRef, type CSSProperties, type PointerEvent, type Ref } from 'react';
import { CardWordmark } from './CardWordmark';
import { useCardTurn } from './useCardTurn';
import styles from './ContactCard.module.scss';

const Knit = dynamic(() => import('./Knit/Knit'), { ssr: false });

export type CardData = Partial<Record<'nombre' | 'telefono' | 'email' | 'localidad', string>>;

interface ContactCardProps {
    ref?: Ref<ContactCardHandle>;
    contact: CardData;
    photo?: File;
    onPhoto: (file?: File) => void;
    photoError: string;
    converting: boolean;
    disabled: boolean;
    complete: boolean;
    onEnvelopeEnd: () => void;
}

export interface ContactCardHandle {
    faceFront: () => Promise<void>;
}

function Portrait({ photo, name }: { photo?: File; name?: string }) {
    const preview = useRef<HTMLImageElement>(null);
    useEffect(() => {
        if (!photo || !preview.current) return;
        const url = URL.createObjectURL(photo);
        preview.current.src = url;
        return () => URL.revokeObjectURL(url);
    }, [photo]);

    if (photo) {
        // Local object URL, only the prepared image is sent with the form.
        // eslint-disable-next-line @next/next/no-img-element
        return <img ref={preview} alt="Tu foto de perfil" />;
    }
    const initials = name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toLocaleUpperCase('es');
    return initials || (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" aria-hidden="true">
            <path d="M4.5 6.5h2.8L9 4h6l1.7 2.5h2.8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/>
            <circle cx="12" cy="12.8" r="3.9" />
        </svg>
    );
}

const brush = '/images/marca/varo-brocha-negra.svg';

function Stamp() {
    return (
        <div className={styles.stamp} aria-hidden="true">
            <div><Image width="981" height="1153" src={brush} alt="" unoptimized /></div>
        </div>
    );
}

function CardFoil() {
    return (
        <span className={styles.foil} aria-hidden="true">
            <span className={styles.foilStickers} />
        </span>
    );
}

const details = [
    { field: 'telefono', label: 'Tu teléfono', path: 'M6 3H4a2 2 0 0 0-2 2c0 8.6 8.4 17 17 17a2 2 0 0 0 2-2v-3l-5-2-2.3 2.2a17 17 0 0 1-7-7L9 8 7 3Z' },
    { field: 'email', label: 'Tu correo electrónico', path: 'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2Zm-1 1 9 7 9-7' },
    { field: 'localidad', label: 'Tu localidad', path: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z' },
] as const;

// Adapted from the rotor and pointer tracking in React Bits Holo Card.
// License: public/notices/react-bits.txt.
function moveFoil(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch' || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));

    card.style.setProperty('--tilt-x', `${(0.5 - y) * 17}deg`);
    card.style.setProperty('--tilt-y', `${(x - 0.5) * 22}deg`);
    card.style.setProperty('--light-x', `${x * 100}%`);
    card.style.setProperty('--light-y', `${y * 100}%`);
    card.style.setProperty('--foil-angle', `${122 + (x - y) * 74}deg`);
    card.setAttribute('data-glint', '');
}

function resetFoil({ currentTarget }: PointerEvent<HTMLDivElement>) {
    currentTarget.removeAttribute('data-glint');
}

export function ContactCard({
    ref, contact, photo, onPhoto, photoError, converting, disabled, complete, onEnvelopeEnd,
}: ContactCardProps) {
    const picker = useRef<HTMLInputElement>(null);
    const rotor = useRef<HTMLDivElement>(null);
    const mail = useRef<HTMLDivElement>(null);
    const openPhoto = () => picker.current?.click();
    const turn = useCardTurn(rotor);
    const showBack = turn.back && !complete;
    useImperativeHandle(ref, () => ({ faceFront: turn.faceFront }), [turn.faceFront]);

    useEffect(() => {
        if (!complete || !mail.current) return;
        let mounted = true;
        // The mail's animation includes the delay for folding and sealing the envelope.
        const flight = mail.current.getAnimations();
        void Promise.allSettled(flight.map(animation => animation.finished)).then(() => {
            if (mounted) onEnvelopeEnd();
        });
        return () => { mounted = false; };
    }, [complete, onEnvelopeEnd]);

    return (
        <div className={styles.stage} data-complete={complete} data-form-card>
            <div className={styles.knitArt} data-contact-knit aria-hidden="true">
                <Knit color="#323236" accentColor="#b6b5ba" stitchSize={20} tilt={24}
                    speed={.13} folds={.38} blur={.32} bloom={.12} cursorPress={.23} intro={false} />
            </div>
            <div className={styles.layout}>
                <div className={styles.mail} ref={mail}>
                    <div className={styles.back} aria-hidden="true" />
                    <div
                        className={styles.card}
                        data-back={showBack}
                        data-grabbing={turn.grabbing && !disabled}
                        data-disabled={disabled}
                        onPointerMove={disabled ? undefined : moveFoil}
                        onPointerLeave={resetFoil}
                        onPointerCancel={resetFoil}
                    >
                        {!complete && (
                            <button
                                type="button" className={styles.flip}
                                aria-label="Girar tarjeta"
                                aria-pressed={showBack}
                                disabled={disabled}
                                onPointerDown={turn.start}
                                onPointerMove={turn.move}
                                onPointerUp={turn.finish}
                                onPointerCancel={turn.finish}
                                onLostPointerCapture={turn.finish}
                                onClick={turn.click}
                            />
                        )}
                        <div className={styles.tilt}>
                            <div
                                ref={rotor}
                                className={styles.rotor}
                                style={{ '--varo-card-turn': `${turn.angle}deg` } as CSSProperties}
                            >
                                <div className={styles.front}>
                                    <CardFoil />
                                    <div className={styles.identity}>
                                        <button
                                            type="button" className={styles.avatar} onClick={openPhoto}
                                            disabled={disabled || converting || showBack}
                                            aria-label={photo ? 'Cambiar foto de perfil' : 'Añadir foto de perfil (opcional)'}
                                        >
                                            <Portrait photo={photo} name={contact.nombre} />
                                        </button>
                                        <strong aria-hidden="true">{contact.nombre?.trim() || 'Tu nombre'}</strong>
                                    </div>
                                    <Stamp />
                                    <ul aria-hidden="true">
                                        {details.map(({ field, label, path }) => (
                                            <li key={field}>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
                                                    <path d={path} />
                                                </svg>
                                                <span>{contact[field]?.trim() || label}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className={styles.reverse} aria-hidden="true">
                                    <CardFoil />
                                    <CardWordmark />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className={styles.pocket} aria-hidden="true" />
                    <div className={styles.flap} aria-hidden="true" />
                    <div className={styles.seal} aria-hidden="true">V</div>
                </div>
                {!complete && (
                    <div className={styles.photoActions}>
                        <input
                            type="file" ref={picker} accept="image/jpeg,image/png,image/webp" hidden
                            aria-label="Foto de perfil" disabled={disabled || converting}
                            onChange={event => {
                                const file = event.target.files?.[0];
                                if (file) onPhoto(file);
                                event.target.value = '';
                            }}
                        />
                        <button type="button" onClick={openPhoto} disabled={disabled || converting}>
                            <span aria-hidden="true">+</span>
                            {converting ? 'Preparando foto…' : photo ? 'Cambiar foto' : 'Añadir foto (opcional)'}
                        </button>
                        {photo && <button type="button" disabled={disabled || converting} onClick={() => onPhoto()}>Quitar foto</button>}
                        {photo && !photoError && <p>La foto se adjuntará al mensaje.</p>}
                        {photoError && <p role="alert">{photoError}</p>}
                    </div>
                )}
            </div>
        </div>
    );
}
