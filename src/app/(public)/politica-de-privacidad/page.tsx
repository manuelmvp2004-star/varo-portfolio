import { LegalContent } from '@/components/legal/LegalContent';
import { hasLegalIdentity, legalIdentity } from '@/components/legal/legalIdentity';
import { RouteLink } from '@/components/motion/RouteLink';
import { buildMetadata } from '@/lib/seo/metadata';

const path = '/politica-de-privacidad';
const description = 'Cómo usamos los datos que compartes con Varo y cómo puedes ejercer tus derechos.';

export const metadata = buildMetadata({ title: 'Política de privacidad', description, path });

export default function PoliticaPrivacidadPage() {
    const { brand, name, email, address } = legalIdentity;
    return (
        <LegalContent path={path} title="Política de privacidad" description={description}
            notice={!hasLegalIdentity && 'La identificación fiscal o el domicilio del responsable están pendientes de completar.'}
            sections={[
                { id: 'responsable', title: 'Responsable del tratamiento', body: (
                    <>
                        <p>{name || brand}, bajo la marca {brand}, es responsable de los datos que se recogen en esta web. Puedes escribir a <a href={`mailto:${email}`}>{email}</a> para cualquier cuestión sobre privacidad.</p>
                        {address && <p>Dirección postal del responsable: {address}.</p>}
                        <p>Los datos completos de identificación están en el <RouteLink href="/aviso-legal">aviso legal</RouteLink>.</p>
                    </>
                ) },
                { id: 'datos', title: 'Datos que facilitas', body: (
                    <>
                        <p>Recogemos tu nombre, teléfono, correo, ubicación seleccionada y el contenido de tu solicitud. Según el formulario, también puedes indicar el servicio, el tipo de inmueble o las fechas aproximadas. Los datos obligatorios permiten tramitar tu petición y responderte. Puedes omitir los campos opcionales.</p>
                        <p>Si eliges añadir una foto, se redimensiona en tu dispositivo y el servidor comprueba si contiene texto inapropiado. Puedes retirarla antes de enviar. Si la mantienes, se adjunta al correo que recibe Varo. Evita incorporar imágenes de otras personas o datos sensibles en el formulario.</p>
                    </>
                ) },
                { id: 'finalidad', title: 'Finalidades y bases jurídicas', body: (
                    <dl>
                        <div><dt>Presupuestos</dt><dd>Gestionar las medidas previas a una posible contratación cuando nos solicitas un presupuesto.</dd></div>
                        <div><dt>Consultas</dt><dd>Responder tus preguntas en el interés legítimo de atender a quienes se ponen en contacto con Varo.</dd></div>
                        <div><dt>Seguridad</dt><dd>Validar los datos y limitar abusos en el interés legítimo de mantener los formularios operativos.</dd></div>
                        <div><dt>Foto opcional</dt><dd>Usarla con tu consentimiento al añadirla. Puedes quitarla antes de enviar o escribirnos para retirar el consentimiento aplicable a usos posteriores.</dd></div>
                        <div><dt>Prestación del servicio</dt><dd>Si contratas, gestionar el servicio en ejecución del contrato y atender las obligaciones legales que correspondan.</dd></div>
                    </dl>
                ) },
                { id: 'proveedores', title: 'Proveedores y servicios externos', body: (
                    <>
                        <p>Para hacer funcionar la web y recibir solicitudes pueden intervenir los proveedores de alojamiento y de correo. También podemos comunicar datos si existe una obligación legal.</p>
                        <p>El selector consulta CartoCiudad, del IGN y el CNIG, con el texto de ubicación que escribes y el identificador de la opción que eliges. Puedes buscar por localidad o código postal si prefieres facilitar una ubicación aproximada. Si abres Google Maps desde el formulario, se comparte la dirección, localidad o código postal seleccionado con ese servicio.</p>
                    </>
                ) },
                { id: 'conservacion', title: 'Durante cuánto tiempo guardamos los datos', body: (
                    <p>Conservamos los datos de las consultas mientras sea necesario gestionarlas y responderte. Si la consulta da paso a un presupuesto o contrato, conservamos la información durante su tramitación y el tiempo necesario para cumplir las obligaciones legales o atender posibles responsabilidades. El almacenamiento de preferencias del navegador se explica en la <RouteLink href="/politica-de-cookies">política de cookies</RouteLink>.</p>
                ) },
                { id: 'derechos', title: 'Cómo ejercer tus derechos', body: (
                    <>
                        <p>Cuando proceda, puedes pedir acceso a tus datos, rectificarlos, solicitar su supresión o portabilidad, limitar el tratamiento u oponerte. Indica qué derecho quieres ejercer y cómo podemos localizar tu solicitud cuando escribas a <a href={`mailto:${email}`}>{email}</a>. Si existen dudas razonables sobre la identidad, pediremos la información imprescindible para comprobarla.</p>
                        <p>Puedes retirar el consentimiento relativo a la foto en cualquier momento. La retirada se aplica al tratamiento posterior y la tramitación del presupuesto puede continuar.</p>
                        <p>También puedes reclamar ante la <a href="https://www.aepd.es/">Agencia Española de Protección de Datos</a>. Las comprobaciones automáticas del formulario ayudan a detectar datos incompletos o inapropiados. Si tienes dificultades para enviar una solicitud, puedes escribirnos directamente.</p>
                    </>
                ) },
            ]}
        />
    );
}
