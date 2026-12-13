/**
 * Maps the approved public error codes to their HTTP statuses.
 */
export const errorStatus = {
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  VALIDATION_ERROR: 422,
  INVALID_CREDENTIALS: 401,
  SERVICE_UNAVAILABLE: 503,
  RATE_LIMIT_EXCEEDED: 429,
  EMAIL_ALREADY_EXISTS: 409,
  ACCESS_TOKEN_EXPIRED: 401,
  REFRESH_TOKEN_INVALID: 401,
  INTERNAL_SERVER_ERROR: 500,

  PROJECT_BUSY: 409,
  PROJECT_NOT_FOUND: 404,
  PROJECT_NOT_READY: 409,
  PROJECT_NOT_EMPTY: 409,
  PROJECT_CAPACITY_REACHED: 409,

  FILE_BUSY: 409,
  FILE_NOT_FOUND: 404,
  FILE_NOT_READY: 409,
  FILE_TOO_LARGE: 413,
  OPERATION_TIMEOUT: 504,
  FILE_CLEANUP_FAILED: 503,
  UNSUPPORTED_FILE_TYPE: 415,
  AI_PROVIDER_UNAVAILABLE: 503,
  DOCUMENT_EXTRACTION_FAILED: 422,
} as const;

/**
 * Represents the supported public application failure codes.
 */
export type ErrorCode = keyof typeof errorStatus;

/**
 * Defines the safe JSON error response contract.
 */
export interface CustomError {
  error: string;
  code: ErrorCode;
}

/**
 * Represents an application failure with an explicit public message and code.
 */
class ApiError extends Error {
  /**
   * Creates a failure whose message is safe for the public API.
   *
   * @param message - The approved public error message.
   * @param code - The supported failure code.
   */
  constructor(
    message: string,
    public readonly code: ErrorCode,
  ) {
    super(message);
  }

  /** Returns the HTTP status associated with the public error code. */
  get status(): number {
    return errorStatus[this.code];
  }

  /** Serializes only the approved public error fields. */
  toJSON(): CustomError {
    return { error: this.message, code: this.code };
  }
}

/**
 * Narrows unknown failures to the application error contract.
 */
export const isApiError = (error: unknown): error is ApiError =>
  error instanceof ApiError;

export default ApiError;
