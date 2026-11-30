package notification_transport

import (
	"net/http"

	_ "actualiteco/actualite/internal/core/domain"
	"actualiteco/actualite/internal/core/logger"
	"actualiteco/actualite/internal/core/middleware"
	"actualiteco/actualite/internal/core/transport/response"
	httputils "actualiteco/actualite/internal/utils/http"
)

// GetAll godoc
// @Summary Получить все уведомления
// @Description Возвращает все уведомления текущего пользователя с пагинацией
// @Tags Notifications
// @Produce json
// @Param page query int false "Номер страницы" minimum(1) default(1)
// @Param page_size query int false "Размер страницы" minimum(1) maximum(30) default(20)
// @Success 200 {object} NotificationsWithPaginationDTOResponse "Уведомления возвращены"
// @Failure 400 {object} domain.CustomError "Неверный запрос"
// @Failure 401 {object} domain.CustomError "Пользователь не авторизован"
// @Failure 500 {object} domain.InternalError "Внутренняя ошибка сервера"
// @Router /notifications [get]
// @Security BearerAuth
func (h *NotificationHTTPHandler) GetAll(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	respWriter := response.NewResponseHandler(logger.FromContext(ctx), w)

	page, pageSize, err := httputils.GetPaginationParamsFromQuery(r)
	if err != nil {
		respWriter.MapError(err)
		return
	}

	userID, err := middleware.GetUserUUIDFromCtx(ctx)
	if err != nil {
		respWriter.MapError(err)
		return
	}

	notifications, pagination, err := h.service.GetAll(ctx, userID, page, pageSize)
	if err != nil {
		respWriter.MapError(err)
		return
	}

	respWriter.JSONResponse(toNotificationsWithPaginationResponse(notifications, pagination, nil), http.StatusOK)
}
