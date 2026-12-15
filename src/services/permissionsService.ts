import type { ChildPermissions, PermissionValues } from '@/types';

import { mockRequest, ServiceError } from './mockClient';
import { db } from './mockDb';

function createDefaultPermissions(childId: string): ChildPermissions {
  const template = Object.values(db.permissions.permissionsByChild)[0];
  const child = db.children.registeredChildren.find(({ id }) => id === childId);
  if (!template || !child) throw new ServiceError('NOT_FOUND', 'İzin bilgisi bulunamadı.');

  const card = child.account?.card;
  return {
    ...template,
    childId,
    lastUpdatedAt: child.addedAt,
    tabs: template.tabs.map(({ cardSummary, ...tab }) => ({
      ...tab,
      ...(cardSummary && card
        ? {
            cardSummary: {
              ...cardSummary,
              cardId: card.cardId,
              cardName: `${child.fullName} - Genç Kartı`,
              maskedNumber: card.maskedCardNumber,
            },
          }
        : {}),
      masterToggle: { ...tab.masterToggle, isEnabled: false },
      permissions: tab.permissions.map((permission) => ({ ...permission, isEnabled: false })),
    })),
  };
}

const findPermissions = (childId: string): ChildPermissions =>
  db.permissions.permissionsByChild[childId] ?? createDefaultPermissions(childId);

export const getPermissions = (childId: string): Promise<ChildPermissions> =>
  mockRequest(() => findPermissions(childId));

export const savePermissions = (
  childId: string,
  values: PermissionValues,
): Promise<ChildPermissions> =>
  mockRequest(() => {
    const current = findPermissions(childId);
    const apply = <T extends { id: string; isEnabled: boolean }>(toggle: T): T => ({
      ...toggle,
      isEnabled: values[toggle.id] ?? toggle.isEnabled,
    });
    const updated: ChildPermissions = {
      ...current,
      lastUpdatedAt: new Date().toISOString(),
      tabs: current.tabs.map((tab) => ({
        ...tab,
        masterToggle: apply(tab.masterToggle),
        permissions: tab.permissions.map(apply),
      })),
    };
    db.permissions.permissionsByChild[childId] = updated;
    return updated;
  });
