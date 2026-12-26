import React, { FC, useEffect, useRef, useState } from 'react';
import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import Avatar from '@components/shared/Avatar/Avatar';
import Icon from '@components/shared/Icon/Icon';
import { ApiErrorCode } from '@models/apiErrorCodes';
import type { Profile, ProfileChanges } from '@models/Profile';
import { getDisplayName } from '@models/Profile';
import { ProfileService } from '@services/ProfileService';
import { useProfileStore } from '@stores/useProfileStore';
import { getApiErrorMessage, parseApiError } from '@utils/error.utils';
import { validateImageFile } from '@utils/file.utils';
import { pluralizeRu } from '@utils/string.utils';
import { charCount } from '@utils/validators.utils';
import AvatarCropModal, { AVATAR_MAX_BYTES } from '../AvatarCropModal/AvatarCropModal';
import base from '../ProfileHeader/ProfileHeader.module.scss';
import { STATUS_MAX, isUsernameFormatValid, profileSchema } from '../validation';
import styles from './ProfileEditor.module.scss';

const STATUS_COUNTER_THRESHOLD = STATUS_MAX - 20;
const STATUS_MAX_HEIGHT = 180;

interface ProfileEditorProps {
    profile: Profile;
    email?: string | null;
    onCancel: () => void;
    onSaved: (profile: Profile) => void;
}

interface ProfileFormValues {
    displayName: string;
    username: string;
    status: string;
}

interface PendingAvatar {
    blob: Blob;
    fileName: string;
    previewUrl: string;
}

const toValues = (profile: Profile): ProfileFormValues => ({
    displayName: getDisplayName(profile),
    username: profile.username,
    status: profile.status,
});

const buildChanges = (
    values: ProfileFormValues,
    initial: ProfileFormValues,
): ProfileChanges => {
    const changes: ProfileChanges = {};

    const displayName = values.displayName.trim();

    if (displayName !== initial.displayName.trim()) {
        changes.displayName = displayName;
    }

    if (values.username !== initial.username) {
        changes.username = values.username;
    }

    if (values.status.trim() !== initial.status.trim()) {
        changes.status = values.status.trim();
    }

    return changes;
};

const ProfileEditor: FC<ProfileEditorProps> = ({ profile, email, onCancel, onSaved }) => {
    const updateProfile = useProfileStore((state) => state.updateProfile);
    const uploadAvatar = useProfileStore((state) => state.uploadAvatar);

    const [cropFile, setCropFile] = useState<File | null>(null);
    const [pendingAvatar, setPendingAvatar] = useState<PendingAvatar | null>(null);
    const [avatarError, setAvatarError] = useState<string | null>(null);

    const fileInput = useRef<HTMLInputElement>(null);
    const statusRef = useRef<HTMLTextAreaElement>(null);
    const formRef = useRef<HTMLFormElement>(null);

    const initial = toValues(profile);

    useEffect(() => {
        if (!pendingAvatar) {
            return undefined;
        }

        return () => URL.revokeObjectURL(pendingAvatar.previewUrl);
    }, [pendingAvatar]);

    const formik = useFormik<ProfileFormValues>({
        initialValues: initial,
        validationSchema: profileSchema,
        onSubmit: async (values) => {
            const changes = buildChanges(values, initial);
            const hasTextChanges = Object.keys(changes).length > 0;
            const avatar = pendingAvatar;

            if (!hasTextChanges && !avatar) {
                onCancel();
                return;
            }

            if (avatar) {
                try {
                    await uploadAvatar(avatar.blob, avatar.fileName);
                    setPendingAvatar(null);
                } catch (error) {
                    toast.error(getApiErrorMessage(error, 'Не удалось загрузить аватар'));
                    return;
                }
            }

            if (hasTextChanges) {
                try {
                    const updated = await updateProfile(changes);
                    toast.success('Профиль обновлён');
                    onSaved(updated);
                } catch (error) {
                    if (parseApiError(error).code === ApiErrorCode.UsernameAlreadyUsed) {
                        formik.setFieldError('username', 'Никнейм занят');
                    } else {
                        toast.error(
                            getApiErrorMessage(error, 'Не удалось сохранить профиль'),
                        );
                    }
                }
                return;
            }

            toast.success('Аватар обновлён');
            onSaved(useProfileStore.getState().profile ?? profile);
        },
    });

    const hasTextChanges = Object.keys(buildChanges(formik.values, initial)).length > 0;
    const hasChanges = hasTextChanges || Boolean(pendingAvatar);
    const disabled = !hasChanges || !formik.isValid || formik.isSubmitting;
    const statusLength = charCount(formik.values.status);

    const shown = (name: keyof ProfileFormValues) =>
        Boolean(formik.touched[name]) || formik.values[name] !== initial[name];

    const nameError = shown('displayName') ? formik.errors.displayName : undefined;
    const usernameError = shown('username') ? formik.errors.username : undefined;
    const statusError = shown('status') ? formik.errors.status : undefined;

    useEffect(() => {
        const element = statusRef.current;
        if (!element) {
            return;
        }
        element.style.height = 'auto';
        const nextHeight = Math.min(element.scrollHeight, STATUS_MAX_HEIGHT);
        element.style.height = `${nextHeight}px`;
        element.style.overflowY = element.scrollHeight > STATUS_MAX_HEIGHT ? 'auto' : 'hidden';
    }, [formik.values.status]);

    useEffect(() => {
        if (!hasChanges) {
            return undefined;
        }

        const handler = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };

        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [hasChanges]);

    useEffect(() => {
        const handler = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !cropFile && !formik.isSubmitting) {
                onCancel();
            }
        };

        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [cropFile, formik.isSubmitting, onCancel]);

    const handleUsernameBlur = async (event: React.FocusEvent<HTMLInputElement>) => {
        formik.handleBlur(event);

        const username = formik.values.username;

        if (username === profile.username || !isUsernameFormatValid(username)) {
            return;
        }

        try {
            if (!(await ProfileService.isUsernameAvailable(username))) {
                formik.setFieldError('username', 'Никнейм занят');
            }
        } catch {
            return;
        }
    };

    const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) {
            return;
        }

        const error = validateImageFile(file, AVATAR_MAX_BYTES);
        setAvatarError(error);
        if (!error) {
            setCropFile(file);
        }
    };

    const handleAvatarConfirm = (blob: Blob, fileName: string) => {
        const previewUrl = URL.createObjectURL(blob);
        setPendingAvatar({ blob, fileName, previewUrl });
        setAvatarError(null);
        setCropFile(null);
    };

    const handleFormKeyDown = (event: React.KeyboardEvent<HTMLFormElement>) => {
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            formRef.current?.requestSubmit();
        }
    };

    const followersLabel = pluralizeRu(profile.followersCount, [
        'подписчик',
        'подписчика',
        'подписчиков',
    ]);
    const followingLabel = pluralizeRu(profile.followingCount, [
        'подписка',
        'подписки',
        'подписок',
    ]);

    return (
        <>
            <section className={base.header}>
                <div className={styles.avatarColumn}>
                    <div className={styles.avatarWrap}>
                        <Avatar
                            url={pendingAvatar?.previewUrl || profile.avatarUrl}
                            name={getDisplayName(profile)}
                            size={96}
                        />
                        <input
                            ref={fileInput}
                            className={styles.hiddenInput}
                            type="file"
                            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                            onChange={handleFile}
                        />
                        <button
                            type="button"
                            className={styles.avatarButton}
                            onClick={() => fileInput.current?.click()}
                            aria-label="Сменить фото"
                            title="Сменить фото"
                            disabled={formik.isSubmitting}
                        >
                            <Icon name="image" size={16} />
                        </button>
                    </div>
                    {avatarError && (
                        <p className={styles.avatarError} role="alert">
                            {avatarError}
                        </p>
                    )}
                </div>

                <form
                    ref={formRef}
                    className={`${base.info} ${styles.form}`}
                    onSubmit={formik.handleSubmit}
                    onKeyDown={handleFormKeyDown}
                    noValidate
                >
                    <div className={base.top}>
                        <div className={styles.fieldsTop}>
                            <div className={styles.nameWrap}>
                                <span className={styles.nameSizer} aria-hidden="true">
                                    {formik.values.displayName || ' '}
                                </span>
                                <input
                                    className={`${styles.nameInput} ${
                                        nameError ? styles.inputError : ''
                                    }`}
                                    name="displayName"
                                    aria-label="Имя"
                                    autoComplete="name"
                                    autoFocus
                                    value={formik.values.displayName}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    aria-invalid={Boolean(nameError)}
                                />
                            </div>
                            {nameError && (
                                <span className={styles.fieldError} role="alert">
                                    {nameError}
                                </span>
                            )}

                            <label
                                className={`${styles.usernameWrap} ${
                                    usernameError ? styles.inputError : ''
                                }`}
                            >
                                <span className={styles.usernamePrefix} aria-hidden="true">
                                    @
                                </span>
                                <span className={styles.usernameField}>
                                    <span className={styles.usernameSizer} aria-hidden="true">
                                        {formik.values.username || ' '}
                                    </span>
                                    <input
                                        className={styles.usernameInput}
                                        name="username"
                                        aria-label="Никнейм"
                                        autoComplete="username"
                                        autoCorrect="off"
                                        autoCapitalize="off"
                                        spellCheck={false}
                                        value={formik.values.username}
                                        onChange={formik.handleChange}
                                        onBlur={handleUsernameBlur}
                                        aria-invalid={Boolean(usernameError)}
                                    />
                                </span>
                            </label>
                            {usernameError && (
                                <span className={styles.fieldError} role="alert">
                                    {usernameError}
                                </span>
                            )}
                        </div>

                        <div className={base.actions}>
                            <button
                                type="button"
                                className={styles.cancelAction}
                                onClick={onCancel}
                                disabled={formik.isSubmitting}
                            >
                                Отмена
                            </button>
                            <button
                                type="submit"
                                className={styles.saveAction}
                                disabled={disabled}
                                aria-busy={formik.isSubmitting}
                            >
                                {formik.isSubmitting ? 'Сохраняем…' : 'Сохранить'}
                            </button>
                        </div>
                    </div>

                    <textarea
                        ref={statusRef}
                        className={`${styles.statusInput} ${
                            statusError ? styles.inputError : ''
                        }`}
                        name="status"
                        aria-label="Статус"
                        rows={1}
                        placeholder="Добавьте статус…"
                        value={formik.values.status}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        aria-invalid={Boolean(statusError)}
                    />

                    <div className={styles.statusFooter}>
                        {statusError ? (
                            <span className={styles.statusError} role="alert">
                                {statusError}
                            </span>
                        ) : (
                            <span />
                        )}
                        <span
                            className={`${styles.counter} ${
                                statusLength >= STATUS_COUNTER_THRESHOLD
                                    ? ''
                                    : styles.counterHidden
                            } ${statusLength > STATUS_MAX ? styles.counterOver : ''}`}
                        >
                            {statusLength}/{STATUS_MAX}
                        </span>
                    </div>

                    <div className={base.meta}>
                        <div className={base.counters}>
                            <span className={base.counter}>
                                <strong>{profile.followersCount}</strong>
                                <span>{followersLabel}</span>
                            </span>
                            <span className={base.counter}>
                                <strong>{profile.followingCount}</strong>
                                <span>{followingLabel}</span>
                            </span>
                        </div>

                        {email && <p className={base.email}>{email}</p>}
                    </div>
                </form>
            </section>

            <AvatarCropModal
                file={cropFile}
                isSaving={false}
                onCancel={() => setCropFile(null)}
                onConfirm={handleAvatarConfirm}
            />
        </>
    );
};

export default ProfileEditor;
