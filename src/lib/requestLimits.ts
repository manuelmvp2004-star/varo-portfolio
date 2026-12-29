import { createHash } from 'node:crypto';
import { isIP } from 'node:net';

// Each accepted operation occupies a single slot. The global cap also bounds
// memory if every request supplies a different address. Keep no raw identifiers.
export function createLimit(total: number, perKey: number, windowMs: number) {
    const active: { at: number; keys: string[] }[] = [];
    return (identifiers: string[] = [], now = Date.now()) => {
        while (active.length && active[0].at <= now - windowMs) active.shift();
        if (active.length >= total) return false;
        const keys = identifiers.map(key => createHash('sha256').update(key).digest('hex'));
        for (const key of keys) {
            let count = 0;
            for (const item of active) {
                if (item.keys.includes(key) && ++count >= perKey) return false;
            }
        }
        active.push({ at: now, keys });
        return true;
    };
}

// Only enable an IP header if the hosting proxy replaces it and is the only
// route to the application. Do not infer the sender from X-Forwarded-For.
export function checkPost(headers: Pick<Headers, 'get'>, expectedOrigin?: string, ipHeader?: string) {
    const site = headers.get('sec-fetch-site');
    const origin = headers.get('origin');
    if (!origin || (site && site !== 'same-origin')) return { error: 403 };
    try {
        const url = new URL(origin);
        if (!['https:', 'http:'].includes(url.protocol) || url.origin !== origin ||
            url.host !== headers.get('host')?.toLowerCase() ||
            (expectedOrigin && origin !== expectedOrigin)) return { error: 403 };
    } catch {
        return { error: 403 };
    }

    const length = Number(headers.get('content-length'));
    if (!Number.isSafeInteger(length) || length < 0 || length > 512 * 1024) return { error: 413 };
    if (ipHeader) {
        if (!['x-real-ip', 'cf-connecting-ip'].includes(ipHeader)) return { error: 403 };
        const ip = headers.get(ipHeader);
        if (!ip || !isIP(ip)) return { error: 403 };
        return { keys: [ip.toLowerCase()] };
    }
    return { keys: [] };
}
