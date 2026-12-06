import type { SearchUserDTO, UsersPageDTO } from './api.types';

export interface SearchUser {
    id: string;
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
    isFollowing: boolean;
}

export const toSearchUser = (dto: SearchUserDTO): SearchUser => ({
    id: dto.id ?? '',
    username: dto.username ?? '',
    displayName: dto.display_name ?? null,
    avatarUrl: dto.avatar_url ?? null,
    isFollowing: dto.is_following === true,
});

export interface UsersPage {
    users: SearchUser[];
    totalPages?: number;
}

export const toUsersPage = (dto: UsersPageDTO): UsersPage => ({
    users: (dto.users ?? []).map(toSearchUser),
    totalPages: dto.pagination?.total_pages,
});
