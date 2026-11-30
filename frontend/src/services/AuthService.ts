import $api from '@api/api';
import type {
    ConfirmEmailRequest,
    LoginRequest,
    RegisterRequest,
    RegisterResponse,
    TokensResponse,
} from '@models/api.types';

export class AuthService {
    static async register(data: RegisterRequest): Promise<RegisterResponse> {
        const response = await $api.post<RegisterResponse>('auth/register', data);
        return response.data;
    }

    static async login(data: LoginRequest): Promise<TokensResponse> {
        const response = await $api.post<TokensResponse>('auth/login', data);
        return response.data;
    }

    static async logout(accessToken: string): Promise<void> {
        await $api.post('/auth/logout', null, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });
    }

    static async requestEmailConfirmation(): Promise<void> {
        await $api.post('/auth/email-confirmation/request');
    }

    static async confirmEmail(token: string): Promise<void> {
        const request: ConfirmEmailRequest = { token };
        await $api.post('/auth/email-confirmation/confirm', request);
    }
}
