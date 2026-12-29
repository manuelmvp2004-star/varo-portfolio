import { randomBytes } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { checkPost, createLimit } from './lib/requestLimits';

const allowPost = createLimit(300, 60, 60_000);
const formPages = new Set(['/contacto', '/presupuesto', '/zonas-de-servicio']);

export function proxy(request: NextRequest) {
    const dev = process.env.NODE_ENV === 'development';
    const path = request.nextUrl.pathname;
    if (request.method === 'POST' && formPages.has(path)) {
        const check = checkPost(request.headers, process.env.VARO_PUBLIC_ORIGIN, process.env.VARO_TRUSTED_IP_HEADER);
        if (check.error) return new NextResponse(null, { status: check.error });
        if (!allowPost(check.keys)) {
            return new NextResponse(null, { status: 429, headers: { 'Retry-After': '60' } });
        }
    } else if (!['GET', 'HEAD'].includes(request.method)) {
        return new NextResponse(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }

    // Both Next's hydration scripts and our two pre-paint scripts use this
    // response's nonce. Never cache or reuse the resulting HTML across visits.
    const nonce = randomBytes(18).toString('base64');
    const policy = [
        "default-src 'self'",
        `script-src 'self' 'nonce-${nonce}'${dev ? " 'unsafe-eval'" : ""}`,
        "script-src-attr 'none'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self'",
        `connect-src 'self'${dev ? ' ws: wss:' : ''}`,
        "worker-src 'self' blob:",
        "object-src 'none'",
        "base-uri 'none'",
        "frame-ancestors 'none'",
        "frame-src 'none'",
        "form-action 'self'",
    ].join('; ');
    const headers = new Headers(request.headers);
    headers.set('x-nonce', nonce);
    headers.set('Content-Security-Policy', policy);
    const response = NextResponse.next({ request: { headers } });
    response.headers.set('Content-Security-Policy', policy);
    return response;
}

export const config = {
    matcher: ['/((?!_next/|images/|favicon.ico|robots.txt|sitemap.xml).*)'],
};
