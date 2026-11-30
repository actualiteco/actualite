/** Короткие имена типов API. Меняются только здесь, если генератор переименует схемы. */
import type {
    InternalFeaturesAuthTransportHttpConfirmEmailDTORequest,
    InternalFeaturesAuthTransportHttpLoginDTO,
    InternalFeaturesAuthTransportHttpRegisterDTO,
    InternalFeaturesAuthTransportHttpRegisterDTOResponse,
    InternalFeaturesAuthTransportHttpTokensDTOResponse,
    InternalFeaturesNotificationTransportHttpNotificationDTOResponse,
    InternalFeaturesNotificationTransportHttpNotificationsWithPaginationDTOResponse,
    InternalFeaturesPostTransportHttpCreatePostDTO,
    InternalFeaturesPostTransportHttpPostDTOResponse,
    InternalFeaturesPostTransportHttpPostWithAuthorDTOResponse,
    InternalFeaturesPostTransportHttpPostsWithPaginationDTOResponse,
    InternalFeaturesProfileTransportHttpProfileResponse,
    InternalFeaturesProfileTransportHttpUpdateProfileRequest,
    InternalFeaturesSearchTransportHttpSearchPostsByQueryRequest,
    InternalFeaturesSearchTransportHttpUserSearchDTOResponse,
} from '@generated/data-contracts';

export type LoginRequest = InternalFeaturesAuthTransportHttpLoginDTO;
export type ConfirmEmailRequest = InternalFeaturesAuthTransportHttpConfirmEmailDTORequest;
export type RegisterRequest = InternalFeaturesAuthTransportHttpRegisterDTO;
export type RegisterResponse = InternalFeaturesAuthTransportHttpRegisterDTOResponse;
export type TokensResponse = InternalFeaturesAuthTransportHttpTokensDTOResponse;

export type NotificationDTO = InternalFeaturesNotificationTransportHttpNotificationDTOResponse;
export type NotificationsPage = InternalFeaturesNotificationTransportHttpNotificationsWithPaginationDTOResponse;

export type CreatePostRequest = InternalFeaturesPostTransportHttpCreatePostDTO;

export type CreatedPost = InternalFeaturesPostTransportHttpPostDTOResponse;
export type Post = InternalFeaturesPostTransportHttpPostWithAuthorDTOResponse;
export type PostsPage = InternalFeaturesPostTransportHttpPostsWithPaginationDTOResponse;

export type Profile = InternalFeaturesProfileTransportHttpProfileResponse;
export type UpdateProfileRequest = InternalFeaturesProfileTransportHttpUpdateProfileRequest;

export type SearchUserDTO = InternalFeaturesSearchTransportHttpUserSearchDTOResponse;
export type SearchPostsByQueryRequest = InternalFeaturesSearchTransportHttpSearchPostsByQueryRequest;
