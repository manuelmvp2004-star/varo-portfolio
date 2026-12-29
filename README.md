This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Presupuesto y contacto

Las rutas `/presupuesto` y `/contacto` usan una acción de servidor de Next.js.
Necesitan un despliegue Node.js. El correo se prepara en el servidor y se envía
a un único buzón de Varo. La dirección del visitante se usa para responderle.

Configura estas variables en el servidor o en `.env.local` para pruebas privadas.
No les añadas el prefijo `NEXT_PUBLIC_` ni subas contraseñas a Git.

| Variable | Valor |
| --- | --- |
| `SMTP_HOST` | Servidor de salida del proveedor de correo |
| `SMTP_PORT` | 465 para TLS directo o 587 para STARTTLS |
| `SMTP_USER` | Usuario del buzón de salida |
| `SMTP_PASSWORD` | Contraseña de aplicación o del buzón |
| `SMTP_FROM` | Remitente autorizado, por defecto el usuario SMTP |
| `VARO_INBOX` | Buzón que debe recibir las solicitudes |

En desarrollo, sin `SMTP_HOST`, se prepara el correo en memoria y se muestra la
animación con un aviso de vista previa. En producción, si faltan datos o el
servidor SMTP rechaza el mensaje, se conserva el formulario y se indica el fallo.

Antes de publicar los textos legales, configura los datos reales del titular y vuelve a compilar.

| Variable | Dato público del titular |
| --- | --- |
| `VARO_LEGAL_NAME` | Nombre completo o razón social |
| `VARO_LEGAL_NIF` | Identificación fiscal |
| `VARO_LEGAL_ADDRESS` | Domicilio |
| `VARO_LEGAL_REGISTRY` | Inscripción registral, si corresponde |

## Preparación del despliegue

- Usa `npm ci`, `npm run build` y `npm start` en Node.js. Reserva `npm run dev` para desarrollo.
- Sirve el sitio por HTTPS y redirige al dominio principal en el alojamiento. Conserva la cabecera `Host` original. Define `VARO_PUBLIC_ORIGIN` con el origen exacto, por ejemplo `https://multiserviciosvaro.com`, sin barra final. Comprueba el buscador y ambos formularios tras configurar el dominio.
- El HTML se genera en cada petición con un identificador de un solo uso para autorizar los scripts. Desactiva la caché compartida de HTML y respuestas de formularios. Las imágenes y los archivos de `/_next/static/` pueden usar caché.
- Limita las peticiones y el tamaño de las subidas también en el alojamiento, antes de llegar a Node. Configura la protección frente a bots y denegación de servicio en el proveedor. Las acciones de la web solo admiten POST desde Contacto, Presupuesto y Zonas de servicio, con un máximo de 512 KiB.
- Solo si el servidor es accesible exclusivamente a través de un proxy que reemplaza la cabecera de IP, define `VARO_TRUSTED_IP_HEADER` como `x-real-ip` o `cf-connecting-ip`. Con esta opción, la web rechaza solicitudes de formulario sin una IP válida en esa cabecera. Déjala sin definir si no se cumplen las condiciones.

Los límites se aplican en memoria por proceso y se restablecen al reiniciar. La columna por IP solo se aplica con un proxy de confianza configurado.

| Operación | Límite total | Por IP |
| --- | --- | --- |
| Peticiones POST | 300 por minuto | 60 por minuto |
| Consultas a CartoCiudad | 180 por minuto | 45 por minuto |
| Revisiones de fotos | 24 por minuto, dos a la vez | 6 por minuto |
| Intentos de envío | 75 cada 5 minutos | 4 cada 5 minutos |

Cada correo y cada teléfono admiten como máximo 4 intentos cada 5 minutos, incluso sin proxy. Para los límites se usan huellas de los identificadores. No se guardan formularios en una base de datos.

Para comprobar los controles locales, ejecuta `node --test tests/security.test.mjs` en Node.js 24 o superior, `npm audit`, `npm run lint` y `npm run build`. Los tests de seguridad son locales y no envían correos.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
