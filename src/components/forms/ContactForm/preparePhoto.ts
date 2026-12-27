export async function preparePhoto(file: File): Promise<File> {
    if (file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        throw new Error('Imagen no admitida');
    }
    const image = await createImageBitmap(file);
    try {
        const side = Math.min(image.width, image.height);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = Math.min(384, side);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('No se pudo preparar la foto');
        ctx.fillStyle = '#fbf7ec';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', .88));
        if (!blob) throw new Error('No se pudo convertir la foto');
        return new File([blob], 'perfil.jpg', { type: blob.type });
    } finally {
        image.close();
    }
}
