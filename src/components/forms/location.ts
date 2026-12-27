export const locationTypes = ['municipio', 'poblacion', 'codpost', 'callejero', 'portal'] as const;
export type LocationType = typeof locationTypes[number];

export type LocationOption = {
    id: string;
    type: LocationType;
    label: string;
    municipality?: string;
    province?: string;
    postalCode?: string;
    latitude?: number;
    longitude?: number;
};

export const locationLimit = 140;

export function mapsSearch(location: LocationOption) {
    const parts = location.label.split(',').map(part => part.trim());
    for (const part of [location.postalCode, location.province, 'España']) {
        if (part && !parts.includes(part)) parts.push(part);
    }
    return `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: parts.join(', ') })}`;
}

export function locationReference(value: unknown) {
    if (typeof value !== 'string' || value.length > 95) return;
    const [type, id, ...extra] = value.split(':');
    if (!extra.length && locationTypes.some(item => item === type) && /^[a-z\d][a-z\d._-]{0,69}$/i.test(id ?? '')) {
        return { type: type as LocationType, id };
    }
}
