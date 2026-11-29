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

import {
  ActualitecoActualiteInternalCoreDomainCustomError,
  ActualitecoActualiteInternalCoreDomainInternalError,
  ActualitecoActualiteInternalFeaturesPostTransportHttpPostsWithPaginationDTOResponse,
  InternalFeaturesSearchTransportHttpSearchPostsByQueryRequest,
  InternalFeaturesSearchTransportHttpUserSearchDTOResponse,
} from "./data-contracts";
import { ContentType, HttpClient, RequestParams } from "./http-client";

export class Search<
  SecurityDataType = unknown,
> extends HttpClient<SecurityDataType> {
  /**
   * @description Возвращает страницу результатов поиска постов по хэштегам.
   *
   * @tags Search
   * @name PostsList
   * @summary Поиск постов по хэштегам
   * @request GET:/search/posts
   * @secure
   */
  postsList = (
    query: {
      /** Хэштеги, перечисленные через запятую. Пример: 'hashtag1,hashtag2' */
      hashtags: string;
      /**
       * Номер страницы
       * @min 1
       * @default 1
       */
      page?: number;
      /**
       * Размер страницы
       * @min 1
       * @max 30
       * @default 20
       */
      page_size?: number;
    },
    params: RequestParams = {},
  ) =>
    this.request<
      ActualitecoActualiteInternalFeaturesPostTransportHttpPostsWithPaginationDTOResponse,
      | ActualitecoActualiteInternalCoreDomainCustomError
      | ActualitecoActualiteInternalCoreDomainInternalError
    >({
      path: `/search/posts`,
      method: "GET",
      query: query,
      secure: true,
      format: "json",
      ...params,
    });
  /**
   * @description Возвращает страницу результатов полнотекстового поиска по содержимому постов и ответов в порядке релевантности.
   *
   * @tags Search
   * @name PostsCreate
   * @summary Поиск постов по query (контенту)
   * @request POST:/search/posts
   * @secure
   */
  postsCreate = (
    request: InternalFeaturesSearchTransportHttpSearchPostsByQueryRequest,
    query?: {
      /**
       * Номер страницы
       * @min 1
       * @default 1
       */
      page?: number;
      /**
       * Размер страницы
       * @min 1
       * @max 30
       * @default 20
       */
      page_size?: number;
    },
    params: RequestParams = {},
  ) =>
    this.request<
      ActualitecoActualiteInternalFeaturesPostTransportHttpPostsWithPaginationDTOResponse,
      | ActualitecoActualiteInternalCoreDomainCustomError
      | ActualitecoActualiteInternalCoreDomainInternalError
    >({
      path: `/search/posts`,
      method: "POST",
      query: query,
      body: request,
      secure: true,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description Возвращает публичные данные пользователей по подстроке в никнейме или отображаемом имени без учёта регистра. Возвращает не более 20 результатов.
   *
   * @tags Search
   * @name UsersList
   * @summary Поиск пользователей
   * @request GET:/search/users
   * @secure
   */
  usersList = (
    query: {
      /** Подстрока для поиска */
      query: string;
    },
    params: RequestParams = {},
  ) =>
    this.request<
      InternalFeaturesSearchTransportHttpUserSearchDTOResponse[],
      | ActualitecoActualiteInternalCoreDomainCustomError
      | ActualitecoActualiteInternalCoreDomainInternalError
    >({
      path: `/search/users`,
      method: "GET",
      query: query,
      secure: true,
      format: "json",
      ...params,
    });
}
