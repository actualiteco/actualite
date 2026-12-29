import React, {
    FC,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';
import { toast } from 'react-toastify';
import Icon from '@components/shared/Icon/Icon';
import { AVATAR_MAX_BYTES, cropToBlob } from '@utils/image.utils';
import styles from './AvatarCropModal.module.scss';

export { AVATAR_MAX_BYTES } from '@utils/image.utils';

interface AvatarCropModalProps {
    file: File | null;
    isSaving: boolean;
    onCancel: () => void;
    onConfirm: (blob: Blob, fileName: string) => void;
}

const MIN_FRAME_RATIO = 0.3;
const MIN_FRAME_PX = 112;
const FOCUSABLE_SELECTOR = 'button:not([disabled])';
const DEFAULT_FRAME: Frame = { x: 0, y: 0, size: 1 };

type Angle = 0 | 90 | 180 | 270;
type Corner = 'nw' | 'ne' | 'se' | 'sw';

interface ImageSize {
    w: number;
    h: number;
}

interface Offset {
    x: number;
    y: number;
}

interface Frame {
    x: number;
    y: number;
    size: number;
}

type Gesture =
    | {
          type: 'pan';
          pointerId: number;
          startX: number;
          startY: number;
          startOffset: Offset;
      }
    | {
          type: 'resize';
          pointerId: number;
          corner: Corner;
          startX: number;
          startY: number;
          startFrame: Frame;
      };

const clamp = (value: number, min: number, max: number): number =>
    Math.min(max, Math.max(min, value));

const getRotatedSize = (natural: ImageSize, angle: Angle): ImageSize =>
    angle === 90 || angle === 270
        ? { w: natural.h, h: natural.w }
        : { w: natural.w, h: natural.h };

const getBaseScale = (viewportSize: number, natural: ImageSize, angle: Angle): number => {
    const rotated = getRotatedSize(natural, angle);
    return Math.max(viewportSize / rotated.w, viewportSize / rotated.h);
};

const clampOffset = (
    offset: Offset,
    viewportSize: number,
    natural: ImageSize,
    angle: Angle,
    frame: Frame,
): Offset => {
    const rotated = getRotatedSize(natural, angle);
    const scale = getBaseScale(viewportSize, natural, angle);
    const halfW = (rotated.w * scale) / 2;
    const halfH = (rotated.h * scale) / 2;
    const frameSize = frame.size * viewportSize;
    const frameCenterX = (frame.x + frame.size / 2 - 0.5) * viewportSize;
    const frameCenterY = (frame.y + frame.size / 2 - 0.5) * viewportSize;
    const rangeX = Math.max(0, halfW - frameSize / 2);
    const rangeY = Math.max(0, halfH - frameSize / 2);

    return {
        x: clamp(offset.x, frameCenterX - rangeX, frameCenterX + rangeX),
        y: clamp(offset.y, frameCenterY - rangeY, frameCenterY + rangeY),
    };
};

const resizeFrame = (
    corner: Corner,
    start: Frame,
    dxPx: number,
    dyPx: number,
    stageSize: number,
): Frame => {
    const dx = dxPx / stageSize;
    const dy = dyPx / stageSize;
    const positiveX = corner === 'ne' || corner === 'se';
    const positiveY = corner === 'sw' || corner === 'se';
    const signX = positiveX ? 1 : -1;
    const signY = positiveY ? 1 : -1;
    const left = start.x;
    const top = start.y;
    const right = start.x + start.size;
    const bottom = start.y + start.size;
    const fixedX = positiveX ? left : right;
    const fixedY = positiveY ? top : bottom;
    const maxSize = Math.min(
        positiveX ? 1 - fixedX : fixedX,
        positiveY ? 1 - fixedY : fixedY,
    );
    const minSize = Math.min(
        maxSize,
        Math.max(MIN_FRAME_RATIO, MIN_FRAME_PX / stageSize),
    );
    const size = clamp(
        start.size + (dx * signX + dy * signY) / 2,
        minSize,
        maxSize,
    );

    return {
        x: positiveX ? fixedX : fixedX - size,
        y: positiveY ? fixedY : fixedY - size,
        size,
    };
};

const CropperOverlay: FC<AvatarCropModalProps & { file: File }> = ({
    file,
    isSaving,
    onCancel,
    onConfirm,
}) => {
    const overlayRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);

    const naturalRef = useRef<ImageSize | null>(null);
    const viewportSizeRef = useRef(0);
    const offsetRef = useRef<Offset>({ x: 0, y: 0 });
    const frameRef = useRef<Frame>({ ...DEFAULT_FRAME });
    const angleRef = useRef<Angle>(0);
    const flippedRef = useRef(false);
    const gestureRef = useRef<Gesture | null>(null);
    const onCancelRef = useRef(onCancel);
    const handleConfirmRef = useRef<() => void>(() => undefined);
    const isSavingRef = useRef(isSaving);

    onCancelRef.current = onCancel;
    isSavingRef.current = isSaving;

    const [url, setUrl] = useState<string | null>(null);
    const [natural, setNatural] = useState<ImageSize | null>(null);
    const [viewportSize, setViewportSize] = useState(0);
    const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
    const [frame, setFrame] = useState<Frame>({ ...DEFAULT_FRAME });
    const [angle, setAngle] = useState<Angle>(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);
    const [dragMode, setDragMode] = useState<'pan' | Corner | null>(null);

    const applyOffset = useCallback((nextOffset: Offset) => {
        const size = viewportSizeRef.current;
        const naturalSize = naturalRef.current;
        const clampedOffset =
            size > 0 && naturalSize
                ? clampOffset(
                      nextOffset,
                      size,
                      naturalSize,
                      angleRef.current,
                      frameRef.current,
                  )
                : nextOffset;

        offsetRef.current = clampedOffset;
        setOffset(clampedOffset);
    }, []);

    const applyFrame = useCallback((nextFrame: Frame) => {
        frameRef.current = nextFrame;
        setFrame(nextFrame);

        const size = viewportSizeRef.current;
        const naturalSize = naturalRef.current;
        if (size > 0 && naturalSize) {
            const clampedOffset = clampOffset(
                offsetRef.current,
                size,
                naturalSize,
                angleRef.current,
                nextFrame,
            );
            offsetRef.current = clampedOffset;
            setOffset(clampedOffset);
        }
    }, []);

    useEffect(() => {
        const objectUrl = URL.createObjectURL(file);
        setUrl(objectUrl);
        setIsLoaded(false);
        setLoadFailed(false);
        setNatural(null);
        naturalRef.current = null;
        offsetRef.current = { x: 0, y: 0 };
        frameRef.current = { ...DEFAULT_FRAME };
        angleRef.current = 0;
        flippedRef.current = false;
        setOffset({ x: 0, y: 0 });
        setFrame({ ...DEFAULT_FRAME });
        setAngle(0);
        setIsFlipped(false);

        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    useEffect(() => {
        const previouslyFocused = document.activeElement as HTMLElement | null;
        const { overflow, paddingRight } = document.body.style;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

        document.body.style.overflow = 'hidden';
        if (scrollbarWidth > 0) {
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        }

        overlayRef.current?.focus();

        return () => {
            document.body.style.overflow = overflow;
            document.body.style.paddingRight = paddingRight;
            previouslyFocused?.focus();
        };
    }, []);

    useEffect(() => {
        const handler = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                if (!isSavingRef.current) {
                    event.preventDefault();
                    onCancelRef.current();
                }
                return;
            }

            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                event.preventDefault();
                handleConfirmRef.current();
                return;
            }

            if (event.key !== 'Tab') {
                return;
            }

            const overlay = overlayRef.current;
            if (!overlay) {
                return;
            }

            const items = Array.from(
                overlay.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
            ).filter((element) => element.offsetParent !== null);

            if (items.length === 0) {
                event.preventDefault();
                overlay.focus();
                return;
            }

            const first = items[0];
            const last = items[items.length - 1];

            if (!overlay.contains(document.activeElement)) {
                event.preventDefault();
                first.focus();
                return;
            }

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, []);

    useEffect(() => {
        const element = viewportRef.current;
        if (!element) {
            return undefined;
        }

        const measure = () => {
            const size = element.getBoundingClientRect().width;
            viewportSizeRef.current = size;
            setViewportSize(size);
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (viewportSize > 0 && naturalRef.current) {
            applyOffset(offsetRef.current);
        }
    }, [viewportSize, applyOffset]);

    const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
        const image = event.currentTarget;
        const nextNatural = { w: image.naturalWidth, h: image.naturalHeight };

        if (!nextNatural.w || !nextNatural.h) {
            setIsLoaded(false);
            setLoadFailed(true);
            return;
        }

        naturalRef.current = nextNatural;
        setNatural(nextNatural);

        if (!viewportSizeRef.current) {
            const size = viewportRef.current?.getBoundingClientRect().width ?? 0;
            viewportSizeRef.current = size;
            setViewportSize(size);
        }

        offsetRef.current = { x: 0, y: 0 };
        frameRef.current = { ...DEFAULT_FRAME };
        angleRef.current = 0;
        flippedRef.current = false;
        setOffset({ x: 0, y: 0 });
        setFrame({ ...DEFAULT_FRAME });
        setAngle(0);
        setIsFlipped(false);
        setIsLoaded(true);
    };

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (
            isSaving ||
            !isLoaded ||
            gestureRef.current ||
            (event.pointerType === 'mouse' && event.button !== 0)
        ) {
            return;
        }

        const target = event.target;
        const handleElement =
            target instanceof Element
                ? target.closest<HTMLElement>('[data-crop-handle]')
                : null;
        const corner = handleElement?.dataset.cropHandle as Corner | undefined;

        event.currentTarget.setPointerCapture(event.pointerId);

        if (corner) {
            gestureRef.current = {
                type: 'resize',
                pointerId: event.pointerId,
                corner,
                startX: event.clientX,
                startY: event.clientY,
                startFrame: { ...frameRef.current },
            };
            setDragMode(corner);
            return;
        }

        gestureRef.current = {
            type: 'pan',
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            startOffset: { ...offsetRef.current },
        };
        setDragMode('pan');
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        const gesture = gestureRef.current;
        if (!gesture || gesture.pointerId !== event.pointerId || isSaving) {
            return;
        }

        if (gesture.type === 'pan') {
            applyOffset({
                x: gesture.startOffset.x + (event.clientX - gesture.startX),
                y: gesture.startOffset.y + (event.clientY - gesture.startY),
            });
            return;
        }

        const size = viewportSizeRef.current;
        if (size <= 0) {
            return;
        }

        applyFrame(
            resizeFrame(
                gesture.corner,
                gesture.startFrame,
                event.clientX - gesture.startX,
                event.clientY - gesture.startY,
                size,
            ),
        );
    };

    const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
        const gesture = gestureRef.current;
        if (!gesture || gesture.pointerId !== event.pointerId) {
            return;
        }

        try {
            event.currentTarget.releasePointerCapture(event.pointerId);
        } catch {
        }

        gestureRef.current = null;
        setDragMode(null);
    };

    const handleDoubleClick = () => {
        if (!isSaving) {
            applyFrame({ ...DEFAULT_FRAME });
            applyOffset({ x: 0, y: 0 });
        }
    };

    const handleRotate = () => {
        if (isSaving) {
            return;
        }

        const nextAngle = ((angleRef.current + 90) % 360) as Angle;
        angleRef.current = nextAngle;
        setAngle(nextAngle);
        applyOffset({ x: 0, y: 0 });
    };

    const handleFlip = () => {
        if (isSaving) {
            return;
        }

        const nextFlipped = !flippedRef.current;
        flippedRef.current = nextFlipped;
        setIsFlipped(nextFlipped);
        applyOffset(offsetRef.current);
    };

    const canConfirm =
        isLoaded && !loadFailed && viewportSize > 0 && Boolean(url) && !isSaving;

    const handleConfirm = async () => {
        const image = imageRef.current;
        const naturalSize = naturalRef.current;
        const size = viewportSizeRef.current;

        if (!canConfirm || !image || !naturalSize || size <= 0) {
            return;
        }

        const currentAngle = angleRef.current;
        const scale = getBaseScale(size, naturalSize, currentAngle);
        const currentOffset = offsetRef.current;
        const currentFrame = frameRef.current;
        const frameSize = currentFrame.size * size;
        const frameCenterX = (currentFrame.x + currentFrame.size / 2 - 0.5) * size;
        const frameCenterY = (currentFrame.y + currentFrame.size / 2 - 0.5) * size;
        const rad = (-currentAngle * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const flip = flippedRef.current ? -1 : 1;
        const half = frameSize / 2;
        const corners: [number, number][] = [
            [frameCenterX - half, frameCenterY - half],
            [frameCenterX + half, frameCenterY - half],
            [frameCenterX + half, frameCenterY + half],
            [frameCenterX - half, frameCenterY + half],
        ];

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;

        for (const [vx, vy] of corners) {
            const qx = (vx - currentOffset.x) / scale;
            const qy = (vy - currentOffset.y) / scale;
            const rx = qx * cos - qy * sin;
            const ry = qx * sin + qy * cos;
            const ux = flip * rx;
            const uy = ry;
            const nx = ux + naturalSize.w / 2;
            const ny = uy + naturalSize.h / 2;

            minX = Math.min(minX, nx);
            minY = Math.min(minY, ny);
            maxX = Math.max(maxX, nx);
            maxY = Math.max(maxY, ny);
        }

        const cropSize = Math.min(
            maxX - minX,
            maxY - minY,
            naturalSize.w,
            naturalSize.h,
        );
        const x = clamp(minX, 0, Math.max(0, naturalSize.w - cropSize));
        const y = clamp(minY, 0, Math.max(0, naturalSize.h - cropSize));

        try {
            const blob = await cropToBlob(
                image,
                { x, y, size: cropSize },
                file.type === 'image/png' ? 'image/png' : 'image/jpeg',
            );

            if (blob.size > AVATAR_MAX_BYTES) {
                toast.error('После обрезки файл превышает 2 МБ. Выберите другое фото');
                return;
            }

            onConfirm(blob, file.type === 'image/png' ? 'avatar.png' : 'avatar.jpg');
        } catch {
            toast.error('Не удалось обработать изображение');
        }
    };

    handleConfirmRef.current = handleConfirm;

    const baseScale =
        viewportSize > 0 && natural ? getBaseScale(viewportSize, natural, angle) : 1;
    const imageTransform = `translate(-50%, -50%) translate(${offset.x}px, ${
        offset.y
    }px) scale(${baseScale}) rotate(${angle}deg) scale(${
        isFlipped ? -1 : 1
    }, 1)`;
    const stageCursorClass =
        dragMode === 'pan'
            ? styles.dragging
            : dragMode === 'nw' || dragMode === 'se'
              ? styles.resizeNwse
              : dragMode === 'ne' || dragMode === 'sw'
                ? styles.resizeNesw
                : '';

    return (
        <div
            ref={overlayRef}
            className={styles.overlay}
            role="dialog"
            aria-modal="true"
            aria-labelledby="avatar-crop-title"
            tabIndex={-1}
        >
            <h2 id="avatar-crop-title" className={styles.srOnly}>
                Аватар
            </h2>

            {loadFailed ? (
                <div className={styles.errorStage}>
                    <p className={styles.errorText}>Не удалось открыть изображение</p>
                </div>
            ) : (
                <div
                    ref={stageRef}
                    className={`${styles.stage} ${stageCursorClass}`}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                    onDoubleClick={handleDoubleClick}
                >
                    <div ref={viewportRef} className={styles.viewport}>
                        {url && (
                            <img
                                ref={imageRef}
                                className={`${styles.image} ${
                                    isLoaded ? styles.imageLoaded : ''
                                }`}
                                src={url}
                                alt="Выбор области аватара"
                                draggable={false}
                                onLoad={handleImageLoad}
                                onError={() => {
                                    setIsLoaded(false);
                                    setLoadFailed(true);
                                }}
                                style={{
                                    width: natural?.w,
                                    height: natural?.h,
                                    transform: imageTransform,
                                }}
                            />
                        )}
                        {!isLoaded && <div className={styles.loading} aria-hidden="true" />}
                        <div
                            className={styles.frame}
                            style={{
                                left: `${frame.x * 100}%`,
                                top: `${frame.y * 100}%`,
                                width: `${frame.size * 100}%`,
                                height: `${frame.size * 100}%`,
                            }}
                            aria-hidden="true"
                        >
                            <span
                                className={`${styles.handle} ${styles.handleNw}`}
                                data-crop-handle="nw"
                            />
                            <span
                                className={`${styles.handle} ${styles.handleNe}`}
                                data-crop-handle="ne"
                            />
                            <span
                                className={`${styles.handle} ${styles.handleSe}`}
                                data-crop-handle="se"
                            />
                            <span
                                className={`${styles.handle} ${styles.handleSw}`}
                                data-crop-handle="sw"
                            />
                        </div>
                    </div>
                </div>
            )}

            <footer className={styles.toolbar}>
                <button
                    type="button"
                    className={styles.cancelAction}
                    onClick={onCancel}
                    disabled={isSaving}
                >
                    Отмена
                </button>

                <button
                    type="button"
                    className={styles.toolButton}
                    onClick={handleFlip}
                    aria-label="Отразить горизонтально"
                    title="Отразить горизонтально"
                    disabled={!isLoaded || isSaving}
                >
                    <Icon name="flip" size={18} />
                </button>

                <button
                    type="button"
                    className={styles.toolButton}
                    onClick={handleRotate}
                    aria-label="Повернуть на 90°"
                    title="Повернуть на 90°"
                    disabled={!isLoaded || isSaving}
                >
                    <Icon name="rotate" size={18} />
                </button>

                <button
                    type="button"
                    className={styles.saveAction}
                    onClick={handleConfirm}
                    disabled={!canConfirm || isSaving}
                    aria-busy={isSaving}
                >
                    {isSaving ? 'Сохраняем…' : 'Сохранить'}
                </button>
            </footer>
        </div>
    );
};

const AvatarCropModal: FC<AvatarCropModalProps> = ({
    file,
    isSaving,
    onCancel,
    onConfirm,
}) => {
    if (!file) {
        return null;
    }

    return (
        <CropperOverlay
            key={`${file.name}-${file.size}-${file.lastModified}`}
            file={file}
            isSaving={isSaving}
            onCancel={onCancel}
            onConfirm={onConfirm}
        />
    );
};

export default AvatarCropModal;
