'use server';

import { createActionLimit } from './actionLimit.server';
import { containsVulgarity } from './moderation';
import { locationLimit, locationReference, type LocationOption } from './location';

const endpoint = 'https://www.cartociudad.es/geocoder/api/geocoder/';

type GeocoderEntry = {
    id?: string;
    type?: string;
    address?: string;
    countryCode?: string;
    muni?: string | null;
    province?: string | null;
    postalCode?: string | null;
    poblacion?: string | null;
    tip_via?: string | null;
    portalNumber?: number | null;
    extension?: string | null;
    noNumber?: boolean | null;
    lat?: number;
    lng?: number;
};

function providerText(value: unknown) {
    return typeof value === 'string' && value.length <= 160 && /^[\p{L}\p{M}\d\p{Zs}.,'’/()ºª–-]+$/u.test(value)
        ? value.trim() : '';
}

function option(value: unknown, detail = false): LocationOption | undefined {
    if (!value || typeof value !== 'object') return;
    const row = value as GeocoderEntry;
    if (row.countryCode !== '011' || typeof row.type !== 'string' || typeof row.id !== 'string') return;
    const ref = locationReference(`${row.type.toLowerCase()}:${row.id}`);
    if (!ref) return;
    const province = providerText(row.province);
    const municipality = providerText(row.muni);
    const town = providerText(row.poblacion) || municipality;
    const road = providerText(row.address);
    const postalCode = typeof row.postalCode === 'string' && /^\d{5}$/.test(row.postalCode) ? row.postalCode : undefined;
    const isAddress = ref.type === 'portal' || ref.type === 'callejero';
    const portal = ref.type === 'portal'
        ? row.noNumber ? 's/n' : [Number.isFinite(row.portalNumber) ? row.portalNumber : '', providerText(row.extension)].filter(Boolean).join(' ')
        : '';
    const label = ref.type === 'codpost' ? postalCode : isAddress
        ? detail ? [[providerText(row.tip_via), road, portal].filter(Boolean).join(' '), town].filter(Boolean).join(', ') : road
        : [ref.type === 'municipio' ? providerText(row.muni) || road : town || road, province].filter(Boolean).join(', ');
    if (!label || label.length > locationLimit) return;
    const coordinates = typeof row.lat === 'number' && typeof row.lng === 'number'
        && row.lat >= 26 && row.lat <= 45 && row.lng >= -19 && row.lng <= 6;
    return {
        ...ref, label, ...(province && { province }), ...(municipality && { municipality }),
        ...(postalCode && { postalCode }),
        ...(coordinates && { latitude: row.lat, longitude: row.lng }),
    };
}

async function lookup(method: 'candidates' | 'find', query: Record<string, string>) {
    const url = new URL(method, endpoint);
    url.search = new URLSearchParams(query).toString();
    const response = await fetch(url, {
        cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(4500),
        headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error('CartoCiudad no disponible');
    return await response.json() as unknown;
}

type SearchResult = { status: 'ok'; items: LocationOption[] } | { status: 'unavailable' | 'invalid' };
const allowLookup = createActionLimit(180, 45, 60_000);

export async function searchLocations(raw: string): Promise<SearchResult> {
    if (typeof raw !== 'string' || raw.length > locationLimit) return { status: 'invalid' };
    const query = providerText(raw);
    if (query.length < 3 || ( /^\d+$/.test(query) && query.length !== 5) || containsVulgarity(query)) {
        return { status: 'invalid' };
    }
    if (!await allowLookup()) return { status: 'unavailable' };
    try {
        const values = await lookup('candidates', { q: query, limit: '12' });
        if (!Array.isArray(values)) return { status: 'unavailable' };
        const byLabel = new Map<string, LocationOption>();
        for (const rawValue of values) {
            const item = option(rawValue);
            if (!item || (/^\d{5}$/.test(query) && (item.type !== 'codpost' || item.postalCode !== query))) continue;
            const key = item.label.toLocaleLowerCase('es');
            if (!byLabel.has(key) || item.type === 'municipio') byLabel.set(key, item);
        }
        return { status: 'ok', items: [...byLabel.values()].slice(0, 7) };
    } catch {
        return { status: 'unavailable' };
    }
}

export async function resolveLocation(reference: string): Promise<LocationOption | null> {
    const ref = locationReference(reference);
    if (!ref) return null;
    if (!await allowLookup()) throw new Error('CartoCiudad no disponible');
    const raw = await lookup('find', { id: ref.id, type: ref.type === 'codpost' ? 'Codpost' : ref.type });
    const verified = option(raw, true);
    return verified?.id === ref.id && verified.type === ref.type ? verified : null;
}
