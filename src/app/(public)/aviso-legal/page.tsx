import { LegalContent } from '@/components/legal/LegalContent';
import { hasLegalIdentity, legalIdentity } from '@/components/legal/legalIdentity';
import { RouteLink } from '@/components/motion/RouteLink';
import { buildMetadata } from '@/lib/seo/metadata';

const path = '/aviso-legal';
const description = 'Quién está detrás de la web de Varo y las condiciones de uso de sus contenidos.';

export const metadata = buildMetadata({ title: 'Aviso legal', description, path });

export default function AvisoLegalPage() {
    const { brand, name, nif, address, registry, phone, email } = legalIdentity;
    return (
        <LegalContent path={path} title="Aviso legal" description={description}
            notice={!hasLegalIdentity && 'Los datos de identificación del titular están pendientes de completar.'}
            sections={[
                { id: 'titular', title: 'Titular y contacto', body: (
                    <>
                        <p>La información de este apartado identifica al titular de multiserviciosvaro.com conforme a la Ley 34/2002.</p>
                        <dl>
                            <div><dt>Nombre comercial</dt><dd>{brand}</dd></div>
                            {name && <div><dt>Titular</dt><dd>{name}</dd></div>}
                            {nif && <div><dt>NIF</dt><dd>{nif}</dd></div>}
                            {address && <div><dt>Domicilio</dt><dd>{address}</dd></div>}
                            {registry && <div><dt>Registro</dt><dd>{registry}</dd></div>}
                            <div><dt>Correo</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>
                            <div><dt>Teléfono</dt><dd><a href="tel:+34616424271">{phone}</a></dd></div>
                        </dl>
                    </>
                ) },
                { id: 'finalidad', title: 'Servicios y presupuestos', body: (
                    <>
                        <p>La web presenta los servicios de pintura, pladur, electricidad, reformas y mantenimiento de Varo. Puedes consultar la cobertura y pedir un presupuesto sin compromiso.</p>
                        <p>El alcance, el precio, los impuestos aplicables, las condiciones de pago y las fechas se concretan en el presupuesto o contrato que corresponda. Enviar el formulario inicia una consulta. La contratación se formaliza por separado, con la información que proceda según el servicio y el tipo de cliente.</p>
                    </>
                ) },
                { id: 'uso', title: 'Uso del sitio', body: (
                    <p>Utiliza la web y sus formularios de manera lícita. Facilita datos ajustados a tu solicitud y que puedas compartir. Evita la suplantación de identidad, el envío automatizado abusivo y cualquier acción que interfiera con el servicio o con el uso de otras personas.</p>
                ) },
                { id: 'contenidos', title: 'Contenidos e imágenes', body: (
                    <>
                        <p>Los textos, marcas e imágenes de la web están sujetos a los derechos de sus titulares y a sus licencias. Para reutilizar un contenido, respeta la licencia correspondiente o solicita autorización cuando sea necesaria.</p>
                        <p>Las imágenes conceptuales y generadas con IA se identifican junto a su uso. Sirven para ilustrar materiales, ambientes o acabados. Las características de una obra se acuerdan en su presupuesto.</p>
                    </>
                ) },
                { id: 'enlaces', title: 'Enlaces y servicios externos', body: (
                    <p>Los enlaces a redes sociales, mapas y otros sitios te llevan a páginas gestionadas por terceros. Consulta sus condiciones antes de compartir información allí. Si encuentras un enlace roto o un contenido incorrecto, puedes avisarnos en <a href={`mailto:${email}`}>{email}</a>.</p>
                ) },
                { id: 'consultas', title: 'Consultas y reclamaciones', body: (
                    <>
                        <p>Puedes escribir a Varo para plantear una consulta, solicitar la corrección de un dato o trasladar una reclamación. Los derechos y las vías de reclamación que reconoce la normativa de consumo siguen siendo aplicables cuando corresponda.</p>
                        <p>Consulta también la <RouteLink href="/politica-de-privacidad">política de privacidad</RouteLink> y la <RouteLink href="/politica-de-cookies">política de cookies</RouteLink>.</p>
                    </>
                ) },
            ]}
        />
    );
}
