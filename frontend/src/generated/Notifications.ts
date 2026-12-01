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
  InternalFeaturesNotificationTransportHttpMarkAllReadResponse,
  InternalFeaturesNotificationTransportHttpNotificationsWithPaginationDTOResponse,
} from "./data-contracts";
import { HttpClient, RequestParams } from "./http-client";

export class Notifications<
  SecurityDataType = unknown,
> extends HttpClient<SecurityDataType> {
  /**
   * @description Возвращает все уведомления текущего пользователя с пагинацией
   *
   * @tags Notifications
   * @name NotificationsList
   * @summary Получить все уведомления
   * @request GET:/notifications
   * @secure
   */
  notificationsList = (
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
      InternalFeaturesNotificationTransportHttpNotificationsWithPaginationDTOResponse,
      | ActualitecoActualiteInternalCoreDomainCustomError
      | ActualitecoActualiteInternalCoreDomainInternalError
    >({
      path: `/notifications`,
      method: "GET",
      query: query,
      secure: true,
      format: "json",
      ...params,
    });
  /**
   * @description Отмечает все непрочитанные уведомления текущего пользователя как прочитанные
   *
   * @tags Notifications
   * @name ReadCreate
   * @summary Отметить все уведомления прочитанными
   * @request POST:/notifications/read
   * @secure
   */
  readCreate = (params: RequestParams = {}) =>
    this.request<
      InternalFeaturesNotificationTransportHttpMarkAllReadResponse,
      | ActualitecoActualiteInternalCoreDomainCustomError
      | ActualitecoActualiteInternalCoreDomainInternalError
    >({
      path: `/notifications/read`,
      method: "POST",
      secure: true,
      format: "json",
      ...params,
    });
  /**
   * @description Возвращает список непрочитанных уведомлений текущего пользователя и общее количество непрочитанных
   *
   * @tags Notifications
   * @name UnreadList
   * @summary Получить непрочитанные уведомления
   * @request GET:/notifications/unread
   * @secure
   */
  unreadList = (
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
      InternalFeaturesNotificationTransportHttpNotificationsWithPaginationDTOResponse,
      | ActualitecoActualiteInternalCoreDomainCustomError
      | ActualitecoActualiteInternalCoreDomainInternalError
    >({
      path: `/notifications/unread`,
      method: "GET",
      query: query,
      secure: true,
      format: "json",
      ...params,
    });
}
