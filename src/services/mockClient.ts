const MIN_DELAY_MS = 400;
const MAX_DELAY_MS = 800;

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export async function mockRequest<T>(handler: () => T): Promise<T> {
  const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
  await new Promise<void>((resolve) => setTimeout(resolve, delay));
  return clone(handler());
}

export class ServiceError extends Error {
  constructor(
    readonly code: 'NOT_FOUND' | 'CHILD_LIMIT_REACHED',
    message: string,
  ) {
    super(message);
    this.name = 'ServiceError';
  }
}
