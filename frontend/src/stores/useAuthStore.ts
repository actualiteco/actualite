import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthService } from '@services/AuthService';
import { ProfileService } from '@services/ProfileService';
import { refreshSession, resetSessionExpiredFlag, setUnauthorizedHandler } from '@api/api';
import { useNotificationStore } from '@stores/useNotificationStore';
import { ApiErrorCode } from '@models/apiErrorCodes';
import type { Profile } from '@models/Profile';
import { parseApiError } from '@utils/error.utils';
import {
    bumpSessionGeneration,
    clearTokens,
    getAccessToken,
    getSessionGeneration,
    hasSession,
    setTokens,
} from '@utils/token.utils';

interface AuthState {
    isAuth: boolean;
    userId: string | null;
    email: string | null;
    emailVerified: boolean;
    username: string | null;
    displayName: string | null;
    avatarUrl: string | null;
    isLoading: boolean;
    emailConfirmationCooldownUntil: number | null;
    isRequestingEmailConfirmation: boolean;

    login: (email: string, password: string) => Promise<void>;
    register: (email: string, username: string, password: string) => Promise<void>;
    logout: () => void;
    clearSession: () => void;
    setProfile: (profile: Profile) => void;
    loadProfile: () => Promise<void>;
    requestEmailConfirmation: () => Promise<EmailConfirmationRequestResult>;
    confirmEmail: (token: string) => Promise<EmailConfirmationResult>;
    setEmailVerified: (value: boolean) => void;
}

type EmailConfirmationRequestResult = 'sent' | 'already-verified';
type EmailConfirmationResult = 'confirmed' | 'already-verified' | 'session-expired';

const EMAIL_CONFIRMATION_COOLDOWN_MS = 30_000;

let emailConfirmationRequest: {
    generation: number;
    promise: Promise<EmailConfirmationRequestResult>;
} | null = null;

type AuthData = Pick<
    AuthState,
    | 'isAuth'
    | 'userId'
    | 'email'
    | 'emailVerified'
    | 'username'
    | 'displayName'
    | 'avatarUrl'
    | 'isLoading'
    | 'emailConfirmationCooldownUntil'
    | 'isRequestingEmailConfirmation'
>;

const initialState: AuthData = {
    isAuth: false,
    userId: null,
    email: null,
    emailVerified: false,
    username: null,
    displayName: null,
    avatarUrl: null,
    isLoading: false,
    emailConfirmationCooldownUntil: null,
    isRequestingEmailConfirmation: false,
};

const profileToState = (profile: Profile) => ({
    userId: profile.id || null,
    username: profile.username || null,
    displayName: profile.displayName || null,
    avatarUrl: profile.avatarUrl || null,
    emailVerified: profile.emailVerified,
});

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            ...initialState,

            async login(email: string, password: string) {
                set({ isLoading: true });
                try {
                    const tokens = await AuthService.login({ email, password });
                    if (!tokens.access_token || !tokens.refresh_token) {
                        throw new Error('Сервер не вернул токены');
                    }
                    setTokens(tokens.access_token, tokens.refresh_token);
                    bumpSessionGeneration();
                    resetSessionExpiredFlag();

                    let profile: Profile;
                    try {
                        profile = await ProfileService.getMe();
                    } catch (error) {
                        clearTokens();
                        throw error;
                    }
                    set({
                        isAuth: true,
                        isLoading: false,
                        email: profile.email || email,
                        ...profileToState(profile),
                    });
                } catch (e) {
                    set({ isLoading: false });
                    throw e;
                }
            },

            async register(email: string, username: string, password: string) {
                set({ isLoading: true });
                try {
                    await AuthService.register({ email, username, password, role: 'user' });
                } catch (e) {
                    set({ isLoading: false });
                    throw e;
                }
                await get().login(email, password);
            },

            logout() {
                const accessToken = getAccessToken();
                get().clearSession();
                if (accessToken) {
                    AuthService.logout(accessToken).catch(() => undefined);
                }
            },

            clearSession() {
                clearTokens();
                useNotificationStore.getState().reset();
                set({ ...initialState });
            },

            setProfile(profile: Profile) {
                set(profileToState(profile));
            },

            async loadProfile() {
                const profile = await ProfileService.getMe();
                get().setProfile(profile);
            },

            async requestEmailConfirmation() {
                const sessionGeneration = getSessionGeneration();
                if (emailConfirmationRequest?.generation === sessionGeneration) {
                    return emailConfirmationRequest.promise;
                }

                const sessionUserId = get().userId;
                const isSameSession = () =>
                    get().userId === sessionUserId &&
                    getSessionGeneration() === sessionGeneration;

                set({ isRequestingEmailConfirmation: true });

                const request = (async (): Promise<EmailConfirmationRequestResult> => {
                    try {
                        await AuthService.requestEmailConfirmation();
                        set({
                            emailConfirmationCooldownUntil:
                                Date.now() + EMAIL_CONFIRMATION_COOLDOWN_MS,
                        });
                        return 'sent';
                    } catch (error) {
                        if (parseApiError(error).code !== ApiErrorCode.AlreadyVerified) {
                            throw error;
                        }
                    }

                    // Почта уже подтверждена, но в токене мог остаться старый claim.
                    // Сначала обновляем токен и только потом меняем локальный статус.
                    if (!isSameSession()) {
                        throw new Error('Сессия изменилась');
                    }

                    try {
                        await refreshSession();
                    } catch (error) {
                        if (!isSameSession()) {
                            throw new Error('Сессия изменилась');
                        }
                        if (parseApiError(error).status === 401) {
                            get().clearSession();
                        }
                        throw error;
                    }

                    if (!isSameSession()) {
                        throw new Error('Сессия изменилась');
                    }

                    set({
                        emailVerified: true,
                        emailConfirmationCooldownUntil: null,
                    });
                    return 'already-verified';
                })();

                emailConfirmationRequest = { generation: sessionGeneration, promise: request };

                try {
                    return await request;
                } finally {
                    if (emailConfirmationRequest?.promise === request) {
                        emailConfirmationRequest = null;
                        set({ isRequestingEmailConfirmation: false });
                    }
                }
            },

            async confirmEmail(token: string) {
                const sessionUserId = get().userId;
                const sessionGeneration = getSessionGeneration();
                const isSameSession = () =>
                    get().userId === sessionUserId &&
                    getSessionGeneration() === sessionGeneration;
                let result: 'confirmed' | 'already-verified' = 'confirmed';

                try {
                    await AuthService.confirmEmail(token);
                } catch (error) {
                    if (parseApiError(error).code !== ApiErrorCode.AlreadyVerified) {
                        throw error;
                    }
                    result = 'already-verified';
                }

                if (!isSameSession()) {
                    throw new Error('Сессия изменилась');
                }

                try {
                    await refreshSession();
                } catch {
                    // Подтверждение прошло, но актуальный claim получить не удалось.
                    // Не оставляем сессию с устаревшим is_email_verified.
                    if (!isSameSession()) {
                        throw new Error('Сессия изменилась');
                    }
                    get().clearSession();
                    return 'session-expired';
                }

                if (!isSameSession()) {
                    throw new Error('Сессия изменилась');
                }

                set({ emailVerified: true });
                return result;
            },

            setEmailVerified(value: boolean) {
                set({ emailVerified: value });
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                userId: state.userId,
                email: state.email,
                emailVerified: state.emailVerified,
                emailConfirmationCooldownUntil: state.emailConfirmationCooldownUntil,
                username: state.username,
                displayName: state.displayName,
                avatarUrl: state.avatarUrl,
            }),
            merge: (persisted, current) => {
                if (!hasSession()) {
                    clearTokens();
                    return { ...current, ...initialState };
                }
                return { ...current, ...(persisted as Partial<AuthState>), isAuth: true };
            },
        },
    ),
);

setUnauthorizedHandler(() => useAuthStore.getState().clearSession());
