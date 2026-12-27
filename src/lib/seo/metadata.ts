import type { Metadata } from 'next';

export const BASE_URL = 'https://multiserviciosvaro.com';
const SITE_NAME = 'Multiservicios Varo';
const DEFAULT_DESCRIPTION =
    'Pintura, pladur, tejados, fachadas y SATE, electricidad, fontanería, reformas y mantenimiento en Lucena y Córdoba. Presupuesto sin compromiso.';

export function buildMetadata({
    title,
    description = DEFAULT_DESCRIPTION,
    path = '',
    ogImage = '/images/umbral-salon.webp',
}: {
    title: string;
    description?: string;
    path?: string;
    ogImage?: string;
}): Metadata {
    const fullTitle = `${title} | ${SITE_NAME}`;
    const canonical = `${BASE_URL}${path}`;

    return {
        title,
        description,
        metadataBase: new URL(BASE_URL),
        alternates: {
            canonical,
        },
        openGraph: {
            title: fullTitle,
            description,
            url: canonical,
            siteName: SITE_NAME,
            images: [
                {
                    url: ogImage,
                    alt: fullTitle,
                },
            ],
            locale: 'es_ES',
            type: 'website',
        },
        twitter: {
            card: 'summary_large_image',
            title: fullTitle,
            description,
            images: [ogImage],
        },
        robots: {
            index: true,
            follow: true,
        },
    };
}
