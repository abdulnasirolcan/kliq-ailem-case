import type { ChildTransactions } from '@/types';

import { mockRequest, ServiceError } from './mockClient';
import { db } from './mockDb';

export const getTransactions = (childId: string): Promise<ChildTransactions> =>
  mockRequest(() => {
    const { transactionsByChild } = db.transactions;
    const existing = transactionsByChild[childId];
    if (existing) return existing;

    const template = Object.values(transactionsByChild).find(({ emptyState }) => emptyState);
    if (!template) throw new ServiceError('NOT_FOUND', 'Hesap hareketleri bulunamadı.');
    return { ...template, childId };
  });
