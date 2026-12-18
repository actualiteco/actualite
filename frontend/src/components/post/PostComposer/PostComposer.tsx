import React, { FC, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import Avatar from '@components/shared/Avatar/Avatar';
import Button from '@components/shared/Button/Button';
import Icon from '@components/shared/Icon/Icon';
import IconButton from '@components/shared/IconButton/IconButton';
import { PostService } from '@services/PostService';
import { useAuthStore } from '@stores/useAuthStore';
import type { Post } from '@models/api.types';
import { getApiErrorMessage, parseApiError } from '@utils/error.utils';
import { MB, validateImageFile } from '@utils/file.utils';
import { fitImageWithinLimit } from '@utils/image.utils';
import styles from './PostComposer.module.scss';

export const POST_MAX_LENGTH = 280;
const POST_IMAGE_MAX_BYTES = 5 * MB;
const COUNTER_THRESHOLD = POST_MAX_LENGTH - 20;

interface PostComposerProps {
    placeholder: string;
    submitLabel: string;
    parentId?: string;
    parentContent?: string;
    compact?: boolean;
    onCreated: (post: Post) => void;
}

const PostComposer: FC<PostComposerProps> = ({
    placeholder,
    submitLabel,
    parentId,
    parentContent,
    compact = false,
    onCreated,
}) => {
    const { userId, username, displayName, avatarUrl } = useAuthStore();

    const [text, setText] = useState('');
    const [image, setImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [imageError, setImageError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const formRef = useRef<HTMLFormElement>(null);

    const authorName = displayName?.trim() || username || 'Вы';

    useEffect(() => {
        const element = textareaRef.current;
        if (!element) {
            return;
        }
        element.style.height = 'auto';
        element.style.height = `${Math.min(element.scrollHeight, compact ? 260 : 200)}px`;
    }, [text, compact]);

    useEffect(() => {
        if (!image) {
            setPreviewUrl(null);
            return undefined;
        }
        const url = URL.createObjectURL(image);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [image]);

    const length = [...text].length;
    const trimmed = text.trim();
    const canSubmit = trimmed.length > 0 && length <= POST_MAX_LENGTH && !isSubmitting;

    const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) {
            return;
        }
        const error = validateImageFile(file, POST_IMAGE_MAX_BYTES);
        setImageError(error);
        setImage(error ? null : file);
    };

    const handlePaste = async (event: React.ClipboardEvent<HTMLDivElement>) => {
        const items = Array.from(event.clipboardData?.items ?? []);
        const imageItem = items.find(
            (item) => item.kind === 'file' && item.type.startsWith('image/'),
        );

        if (!imageItem) {
            return;
        }

        const pasted = imageItem.getAsFile();
        if (!pasted) {
            return;
        }

        event.preventDefault();

        let file = pasted;
        if (!/\.(jpe?g|png)$/i.test(file.name)) {
            const extension =
                file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : '';
            const name = extension ? `clipboard.${extension}` : file.name || 'clipboard';
            file = new File([file], name, { type: file.type });
        }

        const formatError = validateImageFile(file, Number.MAX_SAFE_INTEGER);
        if (formatError) {
            setImage(null);
            setImageError(formatError);
            return;
        }

        if (file.size > POST_IMAGE_MAX_BYTES) {
            try {
                file = await fitImageWithinLimit(file, POST_IMAGE_MAX_BYTES);
            } catch (error) {
                setImage(null);
                setImageError(
                    error instanceof Error
                        ? error.message
                        : 'Не удалось обработать изображение',
                );
                return;
            }
        }

        const error = validateImageFile(file, POST_IMAGE_MAX_BYTES);
        setImageError(error);
        setImage(error ? null : file);
    };

    const removeImage = () => {
        setImage(null);
        setImageError(null);
    };

    const handleTextareaKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            formRef.current?.requestSubmit();
        }
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!canSubmit) {
            return;
        }
        setIsSubmitting(true);
        try {
            const imageUrl = image ? await PostService.uploadImage(image) : undefined;
            const created = await PostService.create({
                content: trimmed,
                image_url: imageUrl,
                parent_id: parentId,
            });
            onCreated({
                id: created.id,
                content: created.content ?? trimmed,
                created_at: created.created_at ?? new Date().toISOString(),
                image_url: created.image_url ?? imageUrl,
                likes_count: created.likes_count ?? 0,
                is_liked: false,
                parent_id: created.parent_id ?? parentId,
                parent_content: parentContent,
                user_id: created.user_id ?? userId ?? undefined,
                username: username ?? undefined,
                display_name: displayName ?? username ?? undefined,
                avatar_url: avatarUrl ?? undefined,
                tags: created.tags ?? [],
            });
            setText('');
            setImage(null);
            setImageError(null);
        } catch (error) {
            if (parseApiError(error).status === 429) {
                toast.error(
                    parentId
                        ? 'Достигнут лимит комментариев (50 в час). Попробуйте позже'
                        : 'Достигнут лимит публикаций (30 в час). Попробуйте позже',
                );
            } else {
                toast.error(getApiErrorMessage(error, 'Не удалось опубликовать'));
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className={`${styles.composer} ${compact ? styles.composerCompact : ''}`}
            onPaste={handlePaste}
        >
            {compact ? (
                <div className={styles.byline}>
                    <Avatar url={avatarUrl} name={displayName ?? username} />
                    <div className={styles.bylineText}>
                        <span className={styles.bylineName}>{authorName}</span>
                        {username && <span className={styles.bylineHandle}>@{username}</span>}
                    </div>
                </div>
            ) : (
                <Avatar url={avatarUrl} name={displayName ?? username} />
            )}

            <form ref={formRef} className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.textareaWrap}>
                    <textarea
                        ref={textareaRef}
                        className={styles.textarea}
                        value={text}
                        onChange={(event) => setText(event.target.value)}
                        onKeyDown={handleTextareaKeyDown}
                        placeholder={placeholder}
                        aria-label={placeholder}
                        rows={compact ? 2 : 3}
                    />

                    <input
                        ref={fileInput}
                        className={styles.hiddenInput}
                        type="file"
                        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                        onChange={handleFile}
                    />

                    {!compact && (
                        <IconButton
                            label="Прикрепить фото"
                            title="Прикрепить фото"
                            variant="ghost"
                            size="sm"
                            className={styles.photoButton}
                            onClick={() => fileInput.current?.click()}
                            disabled={isSubmitting}
                        >
                            <Icon name="image" size={16} />
                        </IconButton>
                    )}
                </div>

                {previewUrl && (
                    <div className={styles.preview}>
                        <img className={styles.previewImage} src={previewUrl} alt="Выбранное фото" />
                        <button
                            type="button"
                            className={styles.removeImage}
                            onClick={removeImage}
                            aria-label="Убрать фото"
                        >
                            <Icon name="close" size={14} />
                        </button>
                    </div>
                )}
                {imageError && <span className={styles.error}>{imageError}</span>}

                <div className={styles.footer}>
                    {compact ? (
                        <div className={styles.footerTools}>
                            <IconButton
                                label="Прикрепить фото"
                                title="Прикрепить фото"
                                variant="ghost"
                                size="sm"
                                onClick={() => fileInput.current?.click()}
                                disabled={isSubmitting}
                            >
                                <Icon name="image" size={16} />
                            </IconButton>
                            {length >= COUNTER_THRESHOLD && (
                                <span
                                    className={`${styles.counter} ${
                                        length > POST_MAX_LENGTH ? styles.counterOver : ''
                                    }`}
                                >
                                    {length}/{POST_MAX_LENGTH}
                                </span>
                            )}
                        </div>
                    ) : (
                        <span
                            className={`${styles.counter} ${
                                length >= COUNTER_THRESHOLD ? '' : styles.counterHidden
                            } ${length > POST_MAX_LENGTH ? styles.counterOver : ''}`}
                        >
                            {length}/{POST_MAX_LENGTH}
                        </span>
                    )}

                    <Button
                        type="submit"
                        className={styles.submit}
                        disabled={!canSubmit}
                        isLoading={isSubmitting}
                    >
                        {submitLabel}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default PostComposer;
