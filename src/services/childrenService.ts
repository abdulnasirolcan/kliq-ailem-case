import type { ChildrenData, ResultModalContent } from '@/types';

import { mockRequest, ServiceError } from './mockClient';
import { db } from './mockDb';

export const getChildren = (): Promise<ChildrenData> =>
  mockRequest(() => ({
    ...db.children,
    availableToAddChildren: db.children.availableToAddChildren.filter(
      ({ id }) => !db.children.registeredChildren.some((child) => child.id === id),
    ),
  }));

export const addChild = (childId: string): Promise<ResultModalContent> =>
  mockRequest(() => {
    const { availableToAddChildren, registeredChildren, parentInfo } = db.children;
    const candidate = availableToAddChildren.find(({ id }) => id === childId);

    if (!candidate || registeredChildren.some(({ id }) => id === childId)) {
      throw new ServiceError('NOT_FOUND', 'Eklenebilecek çocuk bulunamadı.');
    }
    if (registeredChildren.length >= parentInfo.maxAllowedChildren) {
      throw new ServiceError(
        'CHILD_LIMIT_REACHED',
        `En fazla ${parentInfo.maxAllowedChildren} çocuk ekleyebilirsiniz.`,
      );
    }

    const { verificationScenario, expectedModal, ...identity } = candidate;
    if (verificationScenario === 'SUCCESS') {
      registeredChildren.push({
        ...identity,
        status: 'ACTIVE',
        addedAt: new Date().toISOString(),
      });
    }
    return expectedModal;
  });

export const removeChild = (childId: string): Promise<null> =>
  mockRequest(() => {
    const { registeredChildren } = db.children;
    const index = registeredChildren.findIndex(({ id }) => id === childId);
    if (index === -1) throw new ServiceError('NOT_FOUND', 'Çocuk bulunamadı.');
    registeredChildren.splice(index, 1);
    return null;
  });
