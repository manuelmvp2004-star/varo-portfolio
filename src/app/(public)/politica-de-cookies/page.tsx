import { LegalContent } from '@/components/legal/LegalContent';
import { RouteLink } from '@/components/motion/RouteLink';
import { buildMetadata } from '@/lib/seo/metadata';

const path = '/politica-de-cookies';
const description = 'Qué recuerda este sitio en tu navegador, durante cuánto tiempo y cómo borrarlo.';

export const metadata = buildMetadata({ title: 'Política de cookies', description, path });

export default function PoliticaCookiesPage() {
    return (
        <LegalContent path={path} title="Política de cookies" description={description}
            sections={[
                { id: 'almacenamiento', title: 'Qué guarda la web', body: (
                    <>
                        <p>Varo utiliza el almacenamiento de tu navegador para recordar preferencias y evitar que se repitan algunos elementos de la interfaz. El almacenamiento local conserva una preferencia para visitas posteriores. El almacenamiento de sesión sirve para la visita de la pestaña actual.</p>
                        <dl>
                            <div><dt>Modo de color</dt><dd>Recuerda el modo claro u oscuro que eliges. Se mantiene hasta que cambias de tema o borras los datos del sitio.</dd></div>
                            <div><dt>Animación de bienvenida</dt><dd>Evita repetir la entrada completa en la misma sesión de la pestaña.</dd></div>
                            <div><dt>Aviso de privacidad</dt><dd>Recuerda si elegiste confirmar la lectura o seguir sin confirmarla. Se conserva hasta que borras los datos del sitio.</dd></div>
                        </dl>
                    </>
                ) },
                { id: 'aviso', title: 'Qué significa cerrar el aviso', body: (
                    <p>«Entendido» confirma la lectura del aviso. También puedes seguir sin confirmarla. Abrir esta política deja la decisión pendiente. La web no activa cookies de publicidad ni de analítica durante la navegación pública.</p>
                ) },
                { id: 'terceros', title: 'Mapas y enlaces externos', body: (
                    <p>Si abres Google Maps o una red social, la plataforma externa puede utilizar cookies de acuerdo con su propia política. El buscador de ubicación consulta CartoCiudad desde el servidor. La <RouteLink href="/politica-de-privacidad">política de privacidad</RouteLink> explica los datos que se utilizan al buscar o abrir un mapa.</p>
                ) },
                { id: 'preferencias', title: 'Cómo borrar tus preferencias', body: (
                    <>
                        <p>Para cambiar de tema, utiliza el selector junto al menú. Para restablecer las preferencias, busca este dominio en el apartado de privacidad o datos de sitios de tu navegador y elimina los datos que guarda. El tema volverá a claro y la animación y el aviso podrán aparecer de nuevo.</p>
                        <p>Si tu navegador bloquea el almacenamiento, puedes seguir utilizando la web. Algunas preferencias solo se recordarán durante esa visita.</p>
                    </>
                ) },
                { id: 'contacto', title: 'Quién gestiona estas preferencias', body: (
                    <p>En el <RouteLink href="/aviso-legal">aviso legal</RouteLink> encontrarás los datos del titular y el correo de contacto. Si cambia el uso del almacenamiento o de las cookies, este apartado reflejará las herramientas y finalidades activas.</p>
                ) },
            ]}
        />
    );
}
