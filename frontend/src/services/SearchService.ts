import $api from '@api/api';
import type { PostsPage, SearchPostsByQueryRequest, SearchUserDTO } from '@models/api.types';
import { toSearchUser, type SearchUser } from '@models/Search';

const pageParams = (page: number, pageSize: number): Record<string, number> => ({
    page,
    page_size: pageSize,
});

export class SearchService {
    static async searchUsers(query: string): Promise<SearchUser[]> {
        const { data } = await $api.get<SearchUserDTO[]>('/search/users', {
            params: { query },
        });

        return (data ?? []).map(toSearchUser);
    }

    static async searchPostsByHashtags(
        hashtags: string,
        page: number,
        pageSize: number,
    ): Promise<PostsPage> {
        const { data } = await $api.get<PostsPage>('/search/posts', {
            params: { hashtags, ...pageParams(page, pageSize) },
        });

        return data;
    }

    static async searchPostsByText(
        query: string,
        page: number,
        pageSize: number,
    ): Promise<PostsPage> {
        const body: SearchPostsByQueryRequest = { query };

        const { data } = await $api.post<PostsPage>('/search/posts', body, {
            params: pageParams(page, pageSize),
        });

        return data;
    }
}
