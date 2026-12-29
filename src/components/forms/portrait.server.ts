import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { createWorker, OEM, PSM } from 'tesseract.js';
import { createActionLimit } from './actionLimit.server';
import { containsVulgarity } from './moderation';

const resolve = createRequire(join(process.cwd(), 'package.json'));
let active = 0;
const allowPortrait = createActionLimit(24, 6, 60_000);

type PortraitResult = { status: 'ok'; image: Buffer } | { status: 'invalid' | 'language' | 'unavailable' };

export function validPortraitFile(file: unknown): file is File {
    return file instanceof File && file.type === 'image/jpeg' && file.size > 0 && file.size <= 256 * 1024;
}

export async function inspectPortrait(file: File): Promise<PortraitResult> {
    if (!validPortraitFile(file)) return { status: 'invalid' };
    if (!await allowPortrait() || active >= 2) return { status: 'unavailable' };
    active++;
    try {
        const bytes = Buffer.from(await file.arrayBuffer());
        if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return { status: 'invalid' };
        const decoder = sharp(bytes, { limitInputPixels: 384 * 384, failOn: 'error' });
        const metadata = await decoder.metadata().catch(() => undefined);
        if (metadata?.format !== 'jpeg' || !metadata.width || metadata.width !== metadata.height) return { status: 'invalid' };
        // A fresh JPEG removes original metadata and never references a URL or a path from the form.
        const image = await decoder.jpeg({ quality: 87 }).toBuffer();
        const langPath = join(dirname(resolve.resolve('@tesseract.js-data/spa')), '4.0.0_best_int');
        const worker = await createWorker('spa', OEM.LSTM_ONLY, { langPath, cacheMethod: 'none' });
        let timeout: ReturnType<typeof setTimeout> | undefined;
        try {
            await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
            const enlarged = await sharp(image).resize(768).greyscale().normalise().png().toBuffer();
            const result = await Promise.race([
                worker.recognize(enlarged),
                new Promise<never>((_, reject) => {
                    timeout = setTimeout(() => reject(new Error('Lectura de imagen agotada')), 5000);
                }),
            ]);
            return containsVulgarity(result.data.text) ? { status: 'language' } : { status: 'ok', image };
        } finally {
            clearTimeout(timeout);
            await worker.terminate();
        }
    } catch {
        return { status: 'unavailable' };
    } finally {
        active--;
    }
}

export function portraitError(status: 'invalid' | 'language' | 'unavailable') {
    if (status === 'language') return 'La foto contiene texto inapropiado. Puedes cambiarla o quitarla.';
    if (status === 'invalid') return 'La foto no se pudo leer. Elige otra imagen.';
    return 'Ahora mismo no podemos revisar la foto. Puedes cambiarla o enviar el formulario sin ella.';
}
