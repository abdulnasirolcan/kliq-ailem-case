import { AxiosError, CanceledError, type AxiosAdapter, type AxiosResponse } from 'axios';

import { HttpError } from './HttpError';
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
    const body: unknown = typeof config.data === 'string' ? JSON.parse(config.data) : undefined;
    const data = handleRequest(config.method ?? 'get', config.url ?? '', body);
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
