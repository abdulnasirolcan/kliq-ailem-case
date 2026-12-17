interface SavedResponse {
  fingerprint: string;
  data: unknown;
}

export const idempotencyStore = new Map<string, SavedResponse>();
