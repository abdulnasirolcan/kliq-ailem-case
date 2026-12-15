import { isAxiosError } from 'axios';

interface ApiErrorBody {
  code: string;
  message: string;
}

const isApiErrorBody = (value: unknown): value is ApiErrorBody =>
  typeof value === 'object' && value !== null && 'code' in value && 'message' in value;

const FALLBACK_MESSAGE = 'Bir sorun oluştu. Lütfen tekrar deneyin.';

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isRetryable(): boolean {
    return this.status === undefined || this.status >= 500;
  }

  static from(error: unknown): ApiError {
    if (error instanceof ApiError) return error;
    if (isAxiosError(error)) {
      const body: unknown = error.response?.data;
      if (isApiErrorBody(body)) {
        return new ApiError(body.code, body.message, error.response?.status);
      }
      return new ApiError(error.code ?? 'NETWORK', FALLBACK_MESSAGE, error.response?.status);
    }
    return new ApiError('UNKNOWN', FALLBACK_MESSAGE);
  }
}
