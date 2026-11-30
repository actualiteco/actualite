package domain

var (
	ErrInvalidRequest            = NewCustomError("INVALID_REQUEST", "invalid request")
	ErrInternal                  = NewCustomError("INTERNAL_ERROR", "internal server error")
	ErrUnauthorized              = NewCustomError("UNAUTHORIZED", "invalid authorization")
	ErrEmailAlreadyUsed          = NewCustomError("EMAIL_ALREADY_USED", "email is already in use")
	ErrForbidden                 = NewCustomError("FORBIDDEN", "forbidden")
	ErrNotFound                  = NewCustomError("NOT_FOUND", "not found")
	ErrConflict                  = NewCustomError("CONFLICT", "conflict")
	ErrUsernameAlreadyUsed       = NewCustomError("USERNAME_ALREADY_USED", "username is already in use")
	ErrAccessTokenExpired        = NewCustomError("TOKEN_EXPIRED", "access-token expired")
	ErrSessionRevokedOrExpired   = NewCustomError("SESSION_REVOKED_OR_EXPIRED", "session was revoked or expired")
	ErrRequestIsTooLarge         = NewCustomError("REQUEST_IS_TOO_LARGE", "request is too large")
	ErrUnsupportedImageType      = NewCustomError("UNSUPPORTED_IMAGE_TYPE", "image type is invalid")
	ErrTokenInvalidOrExpired     = NewCustomError("PASSWORD_RESET_TOKEN_INVALID_OR_EXPIRED", "token is invalid or expired")
	ErrAlreadyVerified           = NewCustomError("ALREADY_VERIFIED", "user email is already verified")
	ErrEmailVerificationRequired = NewCustomError("EMAIL_VERIFICATION_REQUIRED", "email verification required to make this action")
	ErrValidation                = NewCustomError("VALIDATION_FAILED", "failed to validate")
	ErrTooManyRequests           = NewCustomError("TOO_MANY_REQUESTS", "too many requests")
)

type CustomError struct {
	Code    string `json:"code"`
	Message string `json:"message" example:"invalid request"`
}

type InternalError struct {
	Code    string `json:"code" enums:"INTERNAL_ERROR"`
	Message string `json:"message"`
}

func NewCustomError(code string, msg string) CustomError {
	return CustomError{
		Code:    code,
		Message: msg,
	}
}

func (e CustomError) Error() string {
	return e.Message
}
