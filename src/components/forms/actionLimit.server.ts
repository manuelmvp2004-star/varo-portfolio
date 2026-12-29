import { headers } from 'next/headers';
import { checkPost, createLimit } from '@/lib/requestLimits';

// Each action enforces its own budget before making network calls or starting OCR.
// Recheck the origin here so no action relies solely on the page's proxy matcher.
export function createActionLimit(total: number, perKey: number, windowMs: number) {
    const allow = createLimit(total, perKey, windowMs);
    return async (identifiers: string[] = []) => {
        const request = checkPost(await headers(), process.env.VARO_PUBLIC_ORIGIN, process.env.VARO_TRUSTED_IP_HEADER);
        return !!request.keys && allow([...request.keys, ...identifiers]);
    };
}
