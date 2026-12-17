import {
  AxiosError,
  AxiosHeaders,
  CanceledError,
  type AxiosAdapter,
  type AxiosResponse,
} from 'axios';

import { IDEMPOTENCY_HEADER } from '@/shared/api';

import { HttpError } from './HttpError';
import { idempotencyStore } from './idempotency';
import { handleRequest } from './router';

const MIN_DELAY_MS = 400;
const MAX_DELAY_MS = 800;

const wait = () =>
  new Promise<void>((resolve) =>
    setTimeout(resolve, MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS)),
  );

const clone = (value: unknown): unknown => JSON.parse(JSON.stringify(value));

export const mockAdapter: AxiosAdapter = async (config) => {
  await wait();
  if (config.signal?.aborted) throw new CanceledError();

  const respond = (status: number, data: unknown): AxiosResponse => ({
    status,
    data,
    statusText: '',
    headers: {},
    config,
  });

  try {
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
  } catch (error) {
    if (!(error instanceof HttpError)) throw error;
    const { status, code, message } = error;
    throw new AxiosError(
      message,
      AxiosError.ERR_BAD_REQUEST,
      config,
      null,
      respond(status, { code, message }),
    );
  }
};
