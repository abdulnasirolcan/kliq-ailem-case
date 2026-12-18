import { onlineManager } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { t } from '@/shared/i18n';

interface ApiErrorBody {
  code: string;
  message: string;
}

const isApiErrorBody = (value: unknown): value is ApiErrorBody =>
  typeof value === 'object' && value !== null && 'code' in value && 'message' in value;

const fallbackMessage = () => t('Bir sorun oluştu. Lütfen tekrar deneyin.');
const offlineMessage = () =>
  t('İnternet bağlantınız yok. Bağlantınız geri geldiğinde tekrar deneyin.');
const timeoutMessage = () =>
  t('Bağlantınız yavaş olduğu için yanıt alınamadı. Lütfen tekrar deneyin.');
const unreachableMessage = () => t('Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.');
const TIMEOUT_CODES = new Set(['ECONNABORTED', 'ETIMEDOUT']);

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isOffline(): boolean {
    return this.code === 'OFFLINE';
  }

  get isConnectionProblem(): boolean {
    return this.status === undefined && this.code !== 'UNKNOWN' && !this.isOffline;
  }

  get isRetryable(): boolean {
    return !this.isOffline && (this.status === undefined || this.status >= 500);
  }

  static offline(): ApiError {
    return new ApiError('OFFLINE', offlineMessage());
  }

  static from(error: unknown): ApiError {
    if (error instanceof ApiError) return error;
    if (isAxiosError(error)) {
      const body: unknown = error.response?.data;
      if (isApiErrorBody(body)) {
        return new ApiError(body.code, body.message, error.response?.status);
      }
      if (error.response) {
        return new ApiError(error.code ?? 'HTTP', fallbackMessage(), error.response.status);
      }
      if (!onlineManager.isOnline()) return ApiError.offline();
      const code = error.code ?? 'NETWORK';
      return new ApiError(code, TIMEOUT_CODES.has(code) ? timeoutMessage() : unreachableMessage());
    }
    return new ApiError('UNKNOWN', fallbackMessage());
  }
}
