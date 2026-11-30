import type {
    InternalFeaturesProfileTransportHttpProfileResponse,
    InternalFeaturesProfileTransportHttpUpdateProfileRequest,
} from '@generated/data-contracts';

type ProfileDTO = InternalFeaturesProfileTransportHttpProfileResponse & {
    is_following?: boolean | null;
    // GET /profile/me и PATCH /profile возвращают MyProfileResponse с email_verified,
    // хотя в swagger они описаны как ProfileResponse. Расширяем тип локально.
    email?: string;
    email_verified?: boolean;
    created_at?: string;
};

export interface Profile {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
    status: string;
    email: string;
    emailVerified: boolean;
    followersCount: number;
    followingCount: number;
    createdAt: string;
    isFollowing: boolean | null;
}

export interface ProfileChanges {
    displayName?: string;
    username?: string;
    status?: string;
}

export const toProfile = (dto: ProfileDTO): Profile => ({
    id: dto.id ?? '',
    username: dto.username ?? '',
    displayName: dto.display_name ?? '',
    avatarUrl: dto.avatar_url ?? '',
    status: dto.status ?? '',
    email: dto.email ?? '',
    emailVerified: dto.email_verified ?? false,
    followersCount: dto.followers_count ?? 0,
    followingCount: dto.following_count ?? 0,
    createdAt: dto.created_at ?? '',
    isFollowing: dto.is_following ?? null,
});

export const toUpdateRequest = (changes: ProfileChanges) => {
    const request: Record<string, string> = {};

    if (changes.displayName !== undefined) {
        request.display_name = changes.displayName;
    }

    if (changes.username !== undefined) {
        request.username = changes.username;
    }

    if (changes.status !== undefined) {
        request.status = changes.status;
    }

    return request;
};

export const getDisplayName = (profile: Pick<Profile, 'displayName' | 'username'>): string =>
    profile.displayName.trim() || profile.username;
