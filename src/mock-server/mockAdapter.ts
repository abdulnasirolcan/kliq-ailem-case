import {
  AxiosError,
  AxiosHeaders,
  CanceledError,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { onlineManager } from '@tanstack/react-query';

import { IDEMPOTENCY_HEADER } from '@/shared/api';

import { HttpError } from './HttpError';
import { idempotencyStore } from './idempotency';
import { localize, readLanguage } from './localize';
import { getNetworkSettings } from './networkConditions';
import { handleRequest } from './router';

const OFFLINE_DELAY_MS = 300;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const clone = (value: unknown): unknown => JSON.parse(JSON.stringify(value));

const networkError = (config: InternalAxiosRequestConfig) =>
  new AxiosError('Network Error', AxiosError.ERR_NETWORK, config);

const timeoutError = (config: InternalAxiosRequestConfig) =>
  new AxiosError(`timeout of ${config.timeout}ms exceeded`, AxiosError.ECONNABORTED, config);

export const mockAdapter: AxiosAdapter = async (config) => {
  if (!onlineManager.isOnline()) {
    await sleep(OFFLINE_DELAY_MS);
    throw networkError(config);
  }

  const settings = getNetworkSettings();
  const timeout = config.timeout ? config.timeout : Number.POSITIVE_INFINITY;
  const respondsAt =
    settings.minDelayMs + Math.random() * (settings.maxDelayMs - settings.minDelayMs);
  const arrivesAt = respondsAt / 2;

  if (arrivesAt >= timeout) {
    await sleep(timeout);
    throw timeoutError(config);
  }
  await sleep(arrivesAt);
  if (config.signal?.aborted) throw new CanceledError();
  if (Math.random() < settings.requestLossRate) throw networkError(config);

  const language = readLanguage(AxiosHeaders.from(config.headers).get('Accept-Language'));
  const respond = (status: number, data: unknown): AxiosResponse => ({
    status,
    data: localize(data, language),
    statusText: '',
    headers: {},
    config,
  });

  const handle = (): AxiosResponse => {
    const method = config.method ?? 'get';
    const rawBody = typeof config.data === 'string' ? config.data : '';
    const key = AxiosHeaders.from(config.headers).get(IDEMPOTENCY_HEADER);
    const idempotencyKey = method !== 'get' && typeof key === 'string' ? key : null;
    const fingerprint = `${method} ${config.url ?? ''} ${rawBody}`;

    const saved = idempotencyKey ? idempotencyStore.get(idempotencyKey) : undefined;
    if (saved && saved.fingerprint !== fingerprint) {
      throw new HttpError(
        422,
        'IDEMPOTENCY_KEY_REUSED',
        'Bu işlem anahtarı farklı bir istek için kullanılmış.',
      );
    }
    if (saved) return respond(200, clone(saved.data));

    const body: unknown = rawBody ? JSON.parse(rawBody) : undefined;
    const data = handleRequest(method, config.url ?? '', body);
    if (idempotencyKey) idempotencyStore.set(idempotencyKey, { fingerprint, data: clone(data) });
    return respond(200, clone(data));
  };

  let response: AxiosResponse;
  let failure: AxiosError | null = null;
  try {
    response = handle();
  } catch (error) {
    if (!(error instanceof HttpError)) throw error;
    const { status, code } = error;
    const message = localize(error.message, language);
    response = respond(status, { code, message });
    failure = new AxiosError(message, AxiosError.ERR_BAD_REQUEST, config, null, response);
  }

  if (respondsAt >= timeout) {
    await sleep(timeout - arrivesAt);
    throw timeoutError(config);
  }
  await sleep(respondsAt - arrivesAt);
  if (Math.random() < settings.responseLossRate) throw networkError(config);
  if (failure) throw failure;
  return response;
};
