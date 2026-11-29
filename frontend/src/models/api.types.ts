/** Короткие имена типов API. Меняются только здесь, если генератор переименует схемы. */
import type {
    InternalFeaturesAuthTransportHttpLoginDTO,
    InternalFeaturesAuthTransportHttpRegisterDTO,
    InternalFeaturesAuthTransportHttpRegisterDTOResponse,
    InternalFeaturesAuthTransportHttpTokensDTOResponse,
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
export type RegisterRequest = InternalFeaturesAuthTransportHttpRegisterDTO;
export type RegisterResponse = InternalFeaturesAuthTransportHttpRegisterDTOResponse;
export type TokensResponse = InternalFeaturesAuthTransportHttpTokensDTOResponse;

export type CreatePostRequest = InternalFeaturesPostTransportHttpCreatePostDTO;

/**
 * `parent_content` уже отдаётся API, но пока отсутствует в swagger.json,
 * поэтому дополняем сгенерированный тип локально до обновления спецификации.
 */
export type CreatedPost = InternalFeaturesPostTransportHttpPostDTOResponse & {
    parent_content?: string | null;
};

export type Post = InternalFeaturesPostTransportHttpPostWithAuthorDTOResponse & {
    parent_content?: string | null;
};
export type PostsPage = InternalFeaturesPostTransportHttpPostsWithPaginationDTOResponse;

export type Profile = InternalFeaturesProfileTransportHttpProfileResponse;
export type UpdateProfileRequest = InternalFeaturesProfileTransportHttpUpdateProfileRequest;

export type SearchUserDTO = InternalFeaturesSearchTransportHttpUserSearchDTOResponse;
export type SearchPostsByQueryRequest = InternalFeaturesSearchTransportHttpSearchPostsByQueryRequest;
