export const ApiErrorCode = {
    InvalidRequest: 'INVALID_REQUEST',
    Internal: 'INTERNAL_ERROR',
    Unauthorized: 'UNAUTHORIZED',
    EmailAlreadyUsed: 'EMAIL_ALREADY_USED',
    Forbidden: 'FORBIDDEN',
    NotFound: 'NOT_FOUND',
    Conflict: 'CONFLICT',
    UsernameAlreadyUsed: 'USERNAME_ALREADY_USED',
    TokenExpired: 'TOKEN_EXPIRED',
    SessionRevokedOrExpired: 'SESSION_REVOKED_OR_EXPIRED',
    RequestTooLarge: 'REQUEST_IS_TOO_LARGE',
    UnsupportedImageType: 'UNSUPPORTED_IMAGE_TYPE',
    AlreadyVerified: 'ALREADY_VERIFIED',
    EmailVerificationRequired: 'EMAIL_VERIFICATION_REQUIRED',
    PasswordResetTokenInvalidOrExpired: 'PASSWORD_RESET_TOKEN_INVALID_OR_EXPIRED',
} as const;

export type ApiErrorCode = (typeof ApiErrorCode)[keyof typeof ApiErrorCode];
