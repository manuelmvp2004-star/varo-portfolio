export const legalPages = {
    '/aviso-legal': 'Aviso legal',
    '/politica-de-privacidad': 'Privacidad',
    '/politica-de-cookies': 'Cookies',
} as const;

export type LegalPath = keyof typeof legalPages;

export function isLegalPath(pathname: string): pathname is LegalPath {
    return Object.hasOwn(legalPages, pathname);
}
