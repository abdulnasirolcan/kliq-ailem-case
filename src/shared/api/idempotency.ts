import { randomUUID } from 'expo-crypto';

export const IDEMPOTENCY_HEADER = 'Idempotency-Key';

export const createIdempotencyKey = () => randomUUID();

export const withIdempotencyKey = (key: string) => ({ headers: { [IDEMPOTENCY_HEADER]: key } });
