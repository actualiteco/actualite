package profile_transport

import (
	_ "actualiteco/actualite/internal/core/domain"
	"actualiteco/actualite/internal/core/logger"
	"actualiteco/actualite/internal/core/middleware"
	"actualiteco/actualite/internal/core/transport/response"
	httputils "actualiteco/actualite/internal/utils/http"
	"net/http"

	"go.uber.org/zap"
)

// GetFollowers godoc
// @Summary Получить подписчиков пользователя
// @Description Получить список пользователей, подписанных на пользователя по userID.
// @Tags Profile
// @Accept json
// @Produce json
// @Param userID path string true "User ID (UUID)" Format(uuid) Example(3fa85f64-5717-4562-b3fc-2c963f66afa6)
// @Param page query int false "Номер страницы" minimum(1) default(1)
// @Param page_size query int false "Размер страницы" minimum(1) maximum(30) default(20)
// @Success 200 {object} FollowListResponse "Список возвращён (если он пуст - будет пустой массив)"
// @Failure 400 {object} domain.CustomError "Неверный запрос"
// @Failure 401 {object} domain.CustomError "Пользователь неавторизован"
// @Failure 404 {object} domain.CustomError "Пользователь не найден"
// @Failure 500 {object} domain.InternalError "Внутренняя ошибка сервера"
// @Router /profile/{userID}/followers [get]
// @Security BearerAuth
func (h *ProfileHTTPHandler) GetFollowers(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := logger.FromContext(ctx)
	respWriter := response.NewResponseHandler(log, w)

	page, pageSize, err := httputils.GetPaginationParamsFromQuery(r)
	if err != nil {
		log.Info("get pagination params from query", zap.Error(err))
		respWriter.MapError(err)
		return
	}

	userID, err := httputils.GetUUIDPathValue(r, "userID")
	if err != nil {
		log.Info("get userID from path value", zap.Error(err))
		respWriter.MapError(err)
		return
	}

	viewerID, err := middleware.GetUserUUIDFromCtx(ctx)
	if err != nil {
		log.Error("get userID from context", zap.Error(err))
		respWriter.MapError(err)
		return
	}

	users, pagination, err := h.profileService.GetFollowers(ctx, viewerID, userID, page, pageSize)
	if err != nil {
		log.Error("failed to get followers", zap.Error(err))
		respWriter.MapError(err)
		return
	}

	respWriter.JSONResponse(toFollowListResponse(users, pagination), http.StatusOK)
}

// GetFollowing godoc
// @Summary Получить подписки пользователя
// @Description Получить список пользователей, на которых подписан пользователь по userID.
// @Tags Profile
// @Accept json
// @Produce json
// @Param userID path string true "User ID (UUID)" Format(uuid) Example(3fa85f64-5717-4562-b3fc-2c963f66afa6)
// @Param page query int false "Номер страницы" minimum(1) default(1)
// @Param page_size query int false "Размер страницы" minimum(1) maximum(30) default(20)
// @Success 200 {object} FollowListResponse "Список возвращён (если он пуст - будет пустой массив)"
// @Failure 400 {object} domain.CustomError "Неверный запрос"
// @Failure 401 {object} domain.CustomError "Пользователь неавторизован"
// @Failure 404 {object} domain.CustomError "Пользователь не найден"
// @Failure 500 {object} domain.InternalError "Внутренняя ошибка сервера"
// @Router /profile/{userID}/following [get]
// @Security BearerAuth
func (h *ProfileHTTPHandler) GetFollowing(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := logger.FromContext(ctx)
	respWriter := response.NewResponseHandler(log, w)

	page, pageSize, err := httputils.GetPaginationParamsFromQuery(r)
	if err != nil {
		log.Info("get pagination params from query", zap.Error(err))
		respWriter.MapError(err)
		return
	}

	userID, err := httputils.GetUUIDPathValue(r, "userID")
	if err != nil {
		log.Info("get userID from path value", zap.Error(err))
		respWriter.MapError(err)
		return
	}

	viewerID, err := middleware.GetUserUUIDFromCtx(ctx)
	if err != nil {
		log.Error("get userID from context", zap.Error(err))
		respWriter.MapError(err)
		return
	}

	users, pagination, err := h.profileService.GetFollowing(ctx, viewerID, userID, page, pageSize)
	if err != nil {
		log.Error("failed to get following", zap.Error(err))
		respWriter.MapError(err)
		return
	}

	respWriter.JSONResponse(toFollowListResponse(users, pagination), http.StatusOK)
}
