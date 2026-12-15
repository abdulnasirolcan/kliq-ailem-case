import type { ChildrenData, ResultModalContent } from '@/features/children';

import { db } from '../db';
import { HttpError } from '../HttpError';

export const listChildren = (): ChildrenData => {
  const { registeredChildren, availableToAddChildren, parentInfo } = db.children;
  return {
    parentInfo,
    registeredChildren,
    availableToAddChildren: availableToAddChildren.filter(
      ({ id }) => !registeredChildren.some((child) => child.id === id),
    ),
  };
};

export const addChild = (childId: string): ResultModalContent => {
  const { parentInfo, registeredChildren } = db.children;
  const candidate = listChildren().availableToAddChildren.find(({ id }) => id === childId);

  if (!candidate) {
    throw new HttpError(404, 'CHILD_NOT_FOUND', 'Eklenebilecek çocuk bulunamadı.');
  }
  if (!parentInfo.hasActiveContract) {
    throw new HttpError(403, 'CONTRACT_REQUIRED', 'Çocuk eklemek için aktif sözleşme gerekir.');
  }
  if (registeredChildren.length >= parentInfo.maxAllowedChildren) {
    throw new HttpError(
      409,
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
};

export const removeChild = (childId: string): null => {
  const { registeredChildren } = db.children;
  const index = registeredChildren.findIndex(({ id }) => id === childId);
  if (index === -1) throw new HttpError(404, 'CHILD_NOT_FOUND', 'Çocuk bulunamadı.');

  registeredChildren.splice(index, 1);
  return null;
};
