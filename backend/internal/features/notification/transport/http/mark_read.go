package notification_transport

import (
	"net/http"

	_ "actualiteco/actualite/internal/core/domain"
	"actualiteco/actualite/internal/core/logger"
	"actualiteco/actualite/internal/core/middleware"
	"actualiteco/actualite/internal/core/transport/response"
)

// MarkAllRead godoc
// @Summary Отметить все уведомления прочитанными
// @Description Отмечает все непрочитанные уведомления текущего пользователя как прочитанные
// @Tags Notifications
// @Produce json
// @Success 200 {object} MarkAllReadResponse "Уведомления отмечены прочитанными"
// @Failure 401 {object} domain.CustomError "Пользователь не авторизован"
// @Failure 500 {object} domain.InternalError "Внутренняя ошибка сервера"
// @Router /notifications/read [post]
// @Security BearerAuth
func (h *NotificationHTTPHandler) MarkAllRead(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	respWriter := response.NewResponseHandler(logger.FromContext(ctx), w)

	userID, err := middleware.GetUserUUIDFromCtx(ctx)
	if err != nil {
		respWriter.MapError(err)
		return
	}

	if err := h.service.MarkAllRead(ctx, userID); err != nil {
		respWriter.MapError(err)
		return
	}

	respWriter.JSONResponse(MarkAllReadResponse{Message: "success"}, http.StatusOK)
}
