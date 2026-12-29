interface RequestMessage {
    subject: string;
    nombre: string;
    telefono: string;
    email: string;
    localidad: string;
    descripcion: string;
    servicio: string;
    plazo?: string;
    inmueble?: string;
    portrait?: Buffer;
}

function escapeHtml(text: string) {
    return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

export function requestMessage(request: RequestMessage) {
    const { subject, nombre, telefono, email, localidad, descripcion, servicio, plazo, inmueble, portrait } = request;
    const project = [`Servicio: ${servicio}`];
    if (inmueble) project.push(`Inmueble: ${inmueble}`);
    if (plazo) project.push(`Plazo: ${plazo}`);
    const consent = `Lectura de la política de privacidad confirmada · ${new Date().toISOString()}`;
    const contact = [telefono, email, localidad].map(escapeHtml).join('<br>');
    const description = escapeHtml(descripcion).replace(/\r?\n/g, '<br>');

    return {
        subject,
        replyTo: email,
        text: [
            `Nombre: ${nombre}`, `Teléfono: ${telefono}`, `Correo: ${email}`, `Localidad: ${localidad}`,
            '', ...project, '', descripcion, '', consent,
        ].join('\n'),
        html: `<div lang="es" style="max-width:560px;font:16px/1.5 Arial,sans-serif;color:#2a2520">
            <h1 style="font-size:22px">${escapeHtml(subject)}</h1>
            <div style="background:#fbf7ec;border:1px solid #e1d7c1;padding:24px;border-radius:12px">
                <strong style="float:right;font-size:24px;letter-spacing:-1px">Varo<sup>©</sup></strong>
                ${portrait ? '<img width="72" height="72" style="border-radius:50%" src="cid:perfil@varo" alt="Foto de perfil"><br>' : ''}
                <strong style="font-size:22px">${escapeHtml(nombre)}</strong><br>${contact}
            </div>
            <p>${project.map(escapeHtml).join('<br>')}</p>
            <p style="color:#111110">${description}</p>
            <small>${consent}</small>
        </div>`,
        attachments: portrait ? [{ filename: 'perfil.jpg', content: portrait, contentType: 'image/jpeg', cid: 'perfil@varo' }] : [],
        disableFileAccess: true,
        disableUrlAccess: true,
    };
}
