import { MissingContent } from '@/components/common/NotFound';

export const metadata = { title: '404 · Página no encontrada' };

export default function MissingPage() {
    return <div data-home-surface="light"><MissingContent /></div>;
}
