export enum AppRoutes {
    AUTH = 'auth',
    FEED = 'feed',
    POST = 'post',
    PROFILE = 'profile',
    OTHERS_PROFILE = 'others_profile',
    SEARCH = 'search',
    NOTIFICATIONS = 'notifications',
    CONFIRM_EMAIL = 'confirm_email',
    RESET_PASSWORD = 'reset_password',
}

export const RoutePath: Record<AppRoutes, string> = {
    [AppRoutes.AUTH]: '/auth',
    [AppRoutes.FEED]: '/feed',
    [AppRoutes.POST]: '/post/:id',
    [AppRoutes.PROFILE]: '/profile',
    [AppRoutes.OTHERS_PROFILE]: '/profile/:id',
    [AppRoutes.SEARCH]: '/search',
    [AppRoutes.NOTIFICATIONS]: '/notifications',
    [AppRoutes.CONFIRM_EMAIL]: '/confirm-email',
    [AppRoutes.RESET_PASSWORD]: '/reset',
};

export const getPostPath = (postId: string): string => `/post/${postId}`;
export const getProfilePath = (userId: string): string => `/profile/${userId}`;

export const getHashtagSearchPath = (tag: string): string => {
    const params = new URLSearchParams({
        tab: 'posts',
        hashtags: tag.replace(/^#+/, ''),
    });

    return `${RoutePath[AppRoutes.SEARCH]}?${params.toString()}`;
};
