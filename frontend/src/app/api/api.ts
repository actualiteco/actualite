import axios, { AxiosError, InternalAxiosRequestConfig, isAxiosError } from 'axios';
import { toast } from 'react-toastify';
import { ApiErrorCode } from '@models/apiErrorCodes';
import type { TokensResponse } from '@models/api.types';
import {
    clearTokens,
    getAccessToken,
    getRefreshToken,
    getSessionGeneration,
    setTokens,
} from '@utils/token.utils';

export const API_URL: string = __API_URL__;

const AUTH_ENDPOINTS = [
    '/auth/login',
    '/auth/register',
    '/auth/refresh',
    '/auth/logout',
    '/auth/password-reset/request',
    '/auth/password-reset/confirm',
];
const EMAIL_CONFIRM_ENDPOINT = '/auth/email-confirmation/confirm';

type RetriableConfig = InternalAxiosRequestConfig & {
    _retry?: boolean;
    _sessionGeneration?: number;
};

let isSessionExpiredHandled = false;

let onUnauthorized: (() => void) | null = null;

export const setUnauthorizedHandler = (handler: () => void): void => {
    onUnauthorized = handler;
};

export const resetSessionExpiredFlag = (): void => {
    isSessionExpiredHandled = false;
};

const expireSession = (): void => {
    if (isSessionExpiredHandled) {
        return;
    }
    isSessionExpiredHandled = true;
    clearTokens();
    onUnauthorized?.();
    toast.error('Сессия истекла. Войдите снова', { toastId: 'session-expired' });
};

const $api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    withCredentials: false,
});

const refreshClient = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
});

type PendingRefresh = {
    generation: number;
    promise: Promise<string>;
};

let pendingRefresh: PendingRefresh | null = null;

const refreshAccessToken = (): Promise<string> => {
    const sessionGeneration = getSessionGeneration();
    if (pendingRefresh?.generation === sessionGeneration) {
        return pendingRefresh.promise;
    }
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
        return Promise.reject(new Error('Нет refresh-токена'));
    }
    const promise: Promise<string> = refreshClient
        .post<TokensResponse>('/auth/refresh', { refresh_token: refreshToken })
        .then(({ data }) => {
            if (!data.access_token || !data.refresh_token) {
                throw new Error('Сервер не вернул токены');
            }
            // Пока шёл запрос, пользователь мог выйти или войти другим аккаунтом.
            // Не перезаписываем токены уже другой сессии.
            if (
                getSessionGeneration() !== sessionGeneration ||
                getRefreshToken() !== refreshToken
            ) {
                throw new Error('Сессия изменилась');
            }
            setTokens(data.access_token, data.refresh_token);
            return data.access_token;
        })
        .finally(() => {
            if (pendingRefresh?.promise === promise) {
                pendingRefresh = null;
            }
        });
    pendingRefresh = { generation: sessionGeneration, promise };
    return promise;
};

/**
 * Принудительно обновляет пару токенов (например, после подтверждения почты).
 * Если refresh уже идёт, дожидаемся его и запускаем новый: старый мог начаться
 * до подтверждения почты и вернуть токен со старым claim is_email_verified.
 */
export const refreshSession = async (): Promise<string> => {
    const sessionGeneration = getSessionGeneration();
    if (pendingRefresh?.generation === sessionGeneration) {
        try {
            await pendingRefresh.promise;
        } catch {
            // Предыдущая попытка не удалась — запускаем новую ниже.
        }
    }
    if (getSessionGeneration() !== sessionGeneration) {
        throw new Error('Сессия изменилась');
    }
    return refreshAccessToken();
};

$api.interceptors.request.use((config) => {
    (config as RetriableConfig)._sessionGeneration = getSessionGeneration();
    const token = getAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

$api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const config = error.config as RetriableConfig | undefined;
        const requestGeneration = config?._sessionGeneration;

        // Поздний ответ на запрос из прошлой сессии не должен обновлять токены
        // или разлогинивать пользователя, который уже вошёл заново.
        if (requestGeneration !== undefined && requestGeneration !== getSessionGeneration()) {
            return Promise.reject(error);
        }

        if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
            toast.error('Не удаётся подключиться к серверу', {
                autoClose: 8000,
                toastId: 'network-error',
            });
        }

        const url = config?.url ?? '';
        const isAuthEndpoint = AUTH_ENDPOINTS.some((endpoint) => url.endsWith(endpoint));
        const responseCode = (
            error.response?.data as { error?: { code?: string } } | undefined
        )?.error?.code;
        // Неверный токен подтверждения почты — это тоже 401, но он не должен
        // запускать refresh и разлогинивать пользователя.
        const isInvalidEmailConfirmationToken =
            url.endsWith(EMAIL_CONFIRM_ENDPOINT) &&
            responseCode === ApiErrorCode.PasswordResetTokenInvalidOrExpired;

        if (
            error.response?.status === 401 &&
            config &&
            !isAuthEndpoint &&
            !isInvalidEmailConfirmationToken
        ) {
            if (!config._retry && getRefreshToken()) {
                config._retry = true;

                const sentToken = String(config.headers.Authorization ?? '').replace('Bearer ', '');
                const currentToken = getAccessToken();
                if (currentToken && sentToken && sentToken !== currentToken) {
                    config.headers.Authorization = `Bearer ${currentToken}`;
                    return $api(config);
                }

                try {
                    const token = await refreshAccessToken();
                    config.headers.Authorization = `Bearer ${token}`;
                    return $api(config);
                } catch (refreshError) {
                    if (
                        requestGeneration !== undefined &&
                        requestGeneration !== getSessionGeneration()
                    ) {
                        return Promise.reject(error);
                    }
                    if (isAxiosError(refreshError) && !refreshError.response) {
                        return Promise.reject(error);
                    }
                }
            }
            if (requestGeneration !== undefined && requestGeneration !== getSessionGeneration()) {
                return Promise.reject(error);
            }
            expireSession();
        }
        return Promise.reject(error);
    },
);

export default $api;
