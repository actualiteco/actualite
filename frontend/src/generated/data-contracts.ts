/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface ActualitecoActualiteInternalCoreDomainCustomError {
  code?: string;
  /** @example "invalid request" */
  message?: string;
}

export interface ActualitecoActualiteInternalCoreDomainInternalError {
  code?: "INTERNAL_ERROR";
  message?: string;
}

export interface ActualitecoActualiteInternalFeaturesPostTransportHttpPostWithAuthorDTOResponse {
  /** @example "https://example.com/avatar.jpg" */
  avatar_url?: string;
  /** @example "Hello, world!" */
  content?: string;
  /** @example "2026-03-25T12:00:41.267Z" */
  created_at?: string;
  /** @example "2026-03-25T12:00:41.267Z" */
  deleted_at?: string;
  /** @example "test" */
  display_name?: string;
  /** @example "3fa85f64-5717-4562-b3fc-2c963f66afa6" */
  id?: string;
  /** @example "https://example.com/image.jpg" */
  image_url?: string;
  /** @example false */
  is_liked?: boolean;
  /** @example 10 */
  likes_count?: number;
  /** @example "контент поста-родителя" */
  parent_content?: string;
  /** @example "123e4567-e89b-12d3-a456-426614174000" */
  parent_id?: string;
  /** @example ["['hello'"," 'world']"] */
  tags?: string[];
  /** @example "3fa85f64-5717-4562-b3fc-2c963f66afa6" */
  user_id?: string;
  /** @example "testuser" */
  username?: string;
}

export interface ActualitecoActualiteInternalFeaturesPostTransportHttpPostsWithPaginationDTOResponse {
  pagination?: ActualitecoActualiteInternalFeaturesPostTransportHttpPaginationDTO;
  posts?: ActualitecoActualiteInternalFeaturesPostTransportHttpPostWithAuthorDTOResponse[];
}

export interface ActualitecoActualiteInternalFeaturesPostTransportHttpPaginationDTO {
  /** @example 1 */
  page?: number;
  /** @example 20 */
  page_size?: number;
  /** @example 20 */
  total?: number;
  /** @example 100 */
  total_pages?: number;
}

export interface InternalFeaturesAuthTransportHttpConfirmEmailDTORequest {
  /** @example "email-confirmation-token" */
  token: string;
}

export interface InternalFeaturesAuthTransportHttpConfirmPasswordResetDTORequest {
  /**
   * @minLength 8
   * @maxLength 64
   * @example "new_password"
   */
  new_password: string;
  /** @example "reset-token" */
  token: string;
}

export interface InternalFeaturesAuthTransportHttpLoginDTO {
  /** @example "test.user@email.com" */
  email: string;
  /**
   * @minLength 8
   * @maxLength 64
   * @example "hashpassword"
   */
  password: string;
}

export interface InternalFeaturesAuthTransportHttpRefreshDTO {
  /** @example "old_refresh_token" */
  refresh_token: string;
}

export interface InternalFeaturesAuthTransportHttpRegisterDTO {
  /** @example "m4rkek@gmail.com" */
  email: string;
  /** @example "m4rkek" */
  username?: string;
  /**
   * @minLength 8
   * @maxLength 64
   * @example "supersecretpass"
   */
  password: string;
  /** @example "admin" */
  role: string;
}

export interface InternalFeaturesAuthTransportHttpRegisterDTOResponse {
  /** @example "3fa85f64-5717-4562-b3fc-2c963f66afa6" */
  id?: string;
  /** @example "m4rkek" */
  username?: string;
  /** @example "m4rkek@gmail.com" */
  email?: string;
  /** @example "user" */
  role?: string;
  /** @example "2026-03-25T12:00:41.267Z" */
  createdAt?: string;
}

export interface InternalFeaturesAuthTransportHttpResetPasswordDTORequest {
  /** @example "test.user@email.com" */
  email: string;
}

export interface InternalFeaturesAuthTransportHttpTokensDTOResponse {
  /** @example "new_access_token" */
  access_token?: string;
  /** @example 600 */
  expires_in?: number;
  /** @example "new_refresh_token" */
  refresh_token?: string;
  /** @example "Bearer" */
  token_type?: string;
}

export interface InternalFeaturesNotificationTransportHttpMarkAllReadResponse {
  message?: string;
}

export interface InternalFeaturesNotificationTransportHttpNotificationDTOResponse {
  actor_id?: string;
  avatar_url?: string;
  comment_id?: string;
  created_at?: string;
  display_name?: string;
  id?: string;
  is_read?: boolean;
  post_id?: string;
  type?: string;
  username?: string;
}

export interface InternalFeaturesNotificationTransportHttpNotificationsWithPaginationDTOResponse {
  notifications?: InternalFeaturesNotificationTransportHttpNotificationDTOResponse[];
  pagination?: InternalFeaturesNotificationTransportHttpPaginationDTO;
  unread_count?: number;
}

export interface InternalFeaturesNotificationTransportHttpPaginationDTO {
  page?: number;
  page_size?: number;
  total?: number;
  total_pages?: number;
}

export interface InternalFeaturesPostTransportHttpCreatePostDTO {
  /**
   * @minLength 1
   * @maxLength 280
   * @example "Hello, world!"
   */
  content: string;
  /** @example "https://example.com/image.jpg" */
  image_url?: string;
  /** @example "123e4567-e89b-12d3-a456-426614174000" */
  parent_id?: string;
}

export interface InternalFeaturesPostTransportHttpLikeResponse {
  message?: string;
}

export interface InternalFeaturesPostTransportHttpPostDTOResponse {
  /** @example "Hello, world!" */
  content?: string;
  /** @example "2026-03-25T12:00:41.267Z" */
  created_at?: string;
  /** @example "3fa85f64-5717-4562-b3fc-2c963f66afa6" */
  id?: string;
  /** @example "https://example.com/image.jpg" */
  image_url?: string;
  /** @example 10 */
  likes_count?: number;
  /** @example "контент поста-родителя" */
  parent_content?: string;
  /** @example "123e4567-e89b-12d3-a456-426614174000" */
  parent_id?: string;
  /** @example ["['hello'"," 'world']"] */
  tags?: string[];
  /** @example "3fa85f64-5717-4562-b3fc-2c963f66afa6" */
  user_id?: string;
}

export interface InternalFeaturesPostTransportHttpPostWithAuthorDTOResponse {
  /** @example "https://example.com/avatar.jpg" */
  avatar_url?: string;
  /** @example "Hello, world!" */
  content?: string;
  /** @example "2026-03-25T12:00:41.267Z" */
  created_at?: string;
  /** @example "2026-03-25T12:00:41.267Z" */
  deleted_at?: string;
  /** @example "test" */
  display_name?: string;
  /** @example "3fa85f64-5717-4562-b3fc-2c963f66afa6" */
  id?: string;
  /** @example "https://example.com/image.jpg" */
  image_url?: string;
  /** @example false */
  is_liked?: boolean;
  /** @example 10 */
  likes_count?: number;
  /** @example "контент поста-родителя" */
  parent_content?: string;
  /** @example "123e4567-e89b-12d3-a456-426614174000" */
  parent_id?: string;
  /** @example ["['hello'"," 'world']"] */
  tags?: string[];
  /** @example "3fa85f64-5717-4562-b3fc-2c963f66afa6" */
  user_id?: string;
  /** @example "testuser" */
  username?: string;
}

export interface InternalFeaturesPostTransportHttpPostsWithPaginationDTOResponse {
  pagination?: InternalFeaturesPostTransportHttpPaginationDTO;
  posts?: InternalFeaturesPostTransportHttpPostWithAuthorDTOResponse[];
}

export interface InternalFeaturesPostTransportHttpImageUrlDTOResponse {
  image_url?: string;
}

export interface InternalFeaturesPostTransportHttpPaginationDTO {
  /** @example 1 */
  page?: number;
  /** @example 20 */
  page_size?: number;
  /** @example 20 */
  total?: number;
  /** @example 100 */
  total_pages?: number;
}

export interface InternalFeaturesProfileTransportHttpFollowListResponse {
  pagination?: InternalFeaturesProfileTransportHttpPaginationDTO;
  users?: InternalFeaturesProfileTransportHttpFollowUserResponse[];
}

export interface InternalFeaturesProfileTransportHttpFollowResponse {
  /** @example "success" */
  message?: string;
}

export interface InternalFeaturesProfileTransportHttpFollowUserResponse {
  /** @example "http://localhost:8080/avatar_url" */
  avatar_url?: string;
  /** @example "mark" */
  display_name?: string;
  /** @example 10 */
  followers_count?: number;
  /** @example 5 */
  following_count?: number;
  /** @example "8794e589-0ddb-43ce-9f92-16faafcf4ee4" */
  id?: string;
  /** @example true */
  is_following?: boolean;
  /** @example "username" */
  username?: string;
}

export interface InternalFeaturesProfileTransportHttpProfileResponse {
  /** @example "http://localhost:8080/avatar_url" */
  avatar_url?: string;
  /** @example "mark" */
  display_name?: string;
  /** @example 10 */
  followers_count?: number;
  /** @example 5 */
  following_count?: number;
  /** @example "8794e589-0ddb-43ce-9f92-16faafcf4ee4" */
  id?: string;
  /** @example true */
  is_following?: boolean;
  /** @example "user" */
  role?: string;
  /** @example "something smart" */
  status?: string;
  /** @example "username" */
  username?: string;
}

export interface InternalFeaturesProfileTransportHttpUpdateProfileRequest {
  /** @example "mark" */
  display_name?: string;
  /** @example "something smart" */
  status?: string;
  /** @example "username" */
  username?: string;
}

export interface InternalFeaturesProfileTransportHttpUploadAvatarResponse {
  /** @example "http://localhost:8333/3,01637037d6" */
  avatar_url?: string;
}

export interface InternalFeaturesProfileTransportHttpPaginationDTO {
  /** @example 1 */
  page?: number;
  /** @example 20 */
  page_size?: number;
  /** @example 20 */
  total?: number;
  /** @example 100 */
  total_pages?: number;
}

export interface InternalFeaturesSearchTransportHttpSearchPostsByQueryRequest {
  /** @minLength 1 */
  query: string;
}

export interface InternalFeaturesSearchTransportHttpUserSearchDTOResponse {
  avatar_url?: string;
  display_name?: string;
  followers_count?: number;
  following_count?: number;
  /** @example "3fa85f64-5717-4562-b3fc-2c963f66afa6" */
  id?: string;
  is_following?: boolean;
  username?: string;
}
