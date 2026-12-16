export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_OUTPUT_SIZE = 400;

const canvasToBlob = (
    canvas: HTMLCanvasElement,
    mimeType: string,
    quality?: number,
): Promise<Blob> =>
    new Promise((resolve, reject) => {
        canvas.toBlob(
            (blob) => (blob ? resolve(blob) : reject(new Error('Failed to create image'))),
            mimeType,
            quality,
        );
    });

const loadImageElement = (file: File): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const image = new Image();

        image.onload = () => {
            URL.revokeObjectURL(url);
            resolve(image);
        };
        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Failed to load image'));
        };
        image.src = url;
    });

const imageHasTransparency = (image: HTMLImageElement): boolean => {
    try {
        const canvas = document.createElement('canvas');
        const size = 48;
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext('2d');
        if (!context) {
            return false;
        }
        context.drawImage(image, 0, 0, size, size);
        const data = context.getImageData(0, 0, size, size).data;
        for (let i = 3; i < data.length; i += 4 * 16) {
            if (data[i] < 255) {
                return true;
            }
        }
        return false;
    } catch {
        return false;
    }
};

/**
 * Ужимает изображение до лимита: непрозрачные пережимает в JPEG с уменьшением качества
 * и (при необходимости) размера, прозрачные — уменьшает в PNG.
 */
export const fitImageWithinLimit = async (file: File, maxBytes: number): Promise<File> => {
    const image = await loadImageElement(file);
    const keepPng = file.type === 'image/png' && imageHasTransparency(image);
    const mimeType = keepPng ? 'image/png' : 'image/jpeg';
    const extension = keepPng ? 'png' : 'jpg';
    const baseName = (file.name || 'clipboard').replace(/\.[^.]+$/, '') || 'clipboard';

    let scale = 1;
    let quality = 0.9;

    for (let attempt = 0; attempt < 8; attempt += 1) {
        const width = Math.max(1, Math.round(image.naturalWidth * scale));
        const height = Math.max(1, Math.round(image.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error('Не удалось обработать изображение');
        }

        context.imageSmoothingQuality = 'high';
        if (mimeType === 'image/jpeg') {
            context.fillStyle = '#ffffff';
            context.fillRect(0, 0, width, height);
        }
        context.drawImage(image, 0, 0, width, height);

        const blob = await canvasToBlob(canvas, mimeType, quality);
        if (blob.size <= maxBytes) {
            return new File([blob], `${baseName}.${extension}`, {
                type: mimeType,
                lastModified: Date.now(),
            });
        }

        if (mimeType === 'image/jpeg' && quality > 0.74) {
            quality = Math.max(0.74, quality - 0.08);
        } else {
            scale *= 0.82;
            quality = 0.86;
        }
    }

    throw new Error(`Не удалось уменьшить изображение до ${Math.round(maxBytes / (1024 * 1024))} МБ`);
};

export interface CropArea {
    x: number;
    y: number;
    size: number;
}

export const cropToBlob = (
    image: HTMLImageElement,
    area: CropArea,
    mimeType: string,
    outputSize: number = AVATAR_OUTPUT_SIZE,
): Promise<Blob> =>
    new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        canvas.width = outputSize;
        canvas.height = outputSize;

        const context = canvas.getContext('2d');
        if (!context) {
            reject(new Error('Canvas is not supported'));
            return;
        }

        context.imageSmoothingQuality = 'high';
        context.drawImage(
            image,
            area.x,
            area.y,
            area.size,
            area.size,
            0,
            0,
            outputSize,
            outputSize,
        );

        canvas.toBlob(
            (blob) => (blob ? resolve(blob) : reject(new Error('Failed to create image'))),
            mimeType,
            0.92,
        );
    });
