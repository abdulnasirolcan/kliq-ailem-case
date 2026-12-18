import type { CardStatus } from '@/features/children';
import type {
  CardCancelReason,
  ChildPermissions,
  PermissionTab,
  PermissionUpdate,
  SpendingLimit,
} from '@/features/permissions';

import extra from '../data/permissions-extra.json';
import { db, seed } from '../db';
import { HttpError } from '../HttpError';

const CARD_TAB_ID = 'CARD_PERMISSIONS';
const CARD_LIMIT_ID = 'limit_card';

const limitsByTab: Record<string, SpendingLimit[]> = extra.limitsByTab;
const virtualCards: Record<string, { cardId: string; maskedNumber: string }> = extra.virtualCards;

const findChild = (childId: string) =>
  db.children.registeredChildren.find(({ id }) => id === childId);

const createVirtualCardTab = (childId: string): PermissionTab => {
  const card = virtualCards[childId];
  const firstName = findChild(childId)?.fullName.split(' ')[0] ?? '';
  return {
    ...extra.virtualCardTab,
    ...(card && {
      cardSummary: { ...card, cardName: `${firstName} Sanal Kart`, badge: 'PASİF' },
    }),
  };
};

const withExtras = (permissions: ChildPermissions): ChildPermissions => ({
  ...permissions,
  tabs: [
    ...permissions.tabs.map((tab) => ({ ...tab, limits: limitsByTab[tab.tabId] })),
    createVirtualCardTab(permissions.childId),
  ],
});

const createDefaultPermissions = (childId: string): ChildPermissions => {
  const template = Object.values(seed.permissions.permissionsByChild)[0];
  const child = findChild(childId);
  if (!template || !child) {
    throw new HttpError(404, 'PERMISSIONS_NOT_FOUND', 'İzin bilgisi bulunamadı.');
  }

  const card = child.account?.card;
  return {
    ...template,
    childId,
    lastUpdatedAt: child.addedAt,
    tabs: template.tabs.map(({ cardSummary, ...tab }) => ({
      ...tab,
      ...(cardSummary &&
        card && {
          cardSummary: {
            ...cardSummary,
            cardId: card.cardId,
            cardName: `${child.fullName} Genç Kartı`,
            maskedNumber: card.maskedCardNumber,
          },
        }),
      masterToggle: { ...tab.masterToggle, isEnabled: false },
      permissions: tab.permissions.map((permission) => ({ ...permission, isEnabled: false })),
    })),
  };
};

const loadPermissions = (childId: string): ChildPermissions => {
  const stored = db.permissions.permissionsByChild[childId];
  const permissions = stored ?? createDefaultPermissions(childId);
  return permissions.tabs.some(({ tabId }) => tabId === extra.virtualCardTab.tabId)
    ? permissions
    : withExtras(permissions);
};

const applyCancellation = (tab: PermissionTab): PermissionTab => {
  if (!tab.cardSummary || !db.cancelledCardIds.includes(tab.cardSummary.cardId)) return tab;
  return {
    ...tab,
    cardSummary: { ...tab.cardSummary, isCancelled: true },
    masterToggle: { ...tab.masterToggle, isEnabled: false },
    permissions: tab.permissions.map((permission) => ({ ...permission, isEnabled: false })),
  };
};

export const getPermissions = (childId: string): ChildPermissions => {
  const permissions = loadPermissions(childId);
  const account = findChild(childId)?.account;
  const dailyLimit = account?.card.dailyLimit;
  const currency = account?.currency ?? db.wallet.currency;
  return {
    ...permissions,
    tabs: permissions.tabs.map(applyCancellation).map((tab) => ({
      ...tab,
      limits: tab.limits?.map((limit) =>
        limit.id === CARD_LIMIT_ID && dailyLimit !== undefined
          ? { ...limit, amount: dailyLimit, currency }
          : { ...limit, currency },
      ),
    })),
  };
};

export const getCardStatus = (childId: string): CardStatus => {
  const card = getPermissions(childId).tabs.find(({ tabId }) => tabId === CARD_TAB_ID);
  if (card?.cardSummary?.isCancelled) return 'CANCELLED';
  if (card?.masterToggle.isEnabled) return 'ACTIVE';
  return childId in db.permissions.permissionsByChild ? 'FROZEN' : 'INACTIVE';
};

export const savePermissions = (
  childId: string,
  { permissions: values, limits: amounts }: PermissionUpdate,
): ChildPermissions => {
  const current = getPermissions(childId);
  const isInvalid = current.tabs
    .flatMap(({ limits }) => limits ?? [])
    .some(({ id, amount, maxAmount }) => {
      const next = amounts[id] ?? amount;
      return next <= 0 || next > maxAmount;
    });
  if (isInvalid) throw new HttpError(422, 'INVALID_LIMIT', 'Limit izin verilen aralıkta değil.');

  const apply = <T extends { id: string; isEnabled: boolean }>(toggle: T): T => ({
    ...toggle,
    isEnabled: values[toggle.id] ?? toggle.isEnabled,
  });
  db.permissions.permissionsByChild[childId] = {
    ...current,
    lastUpdatedAt: new Date().toISOString(),
    tabs: current.tabs.map((tab) => ({
      ...tab,
      masterToggle: apply(tab.masterToggle),
      permissions: tab.permissions.map(apply),
      limits: tab.limits?.map((limit) => ({
        ...limit,
        amount: amounts[limit.id] ?? limit.amount,
      })),
    })),
  };

  const card = findChild(childId)?.account?.card;
  const cardLimit = amounts[CARD_LIMIT_ID];
  if (card && cardLimit !== undefined) card.dailyLimit = cardLimit;
  return getPermissions(childId);
};

const cancelReasons: CardCancelReason[] = ['LOST', 'STOLEN', 'UNUSED'];

export const cancelCard = (
  childId: string,
  cardId: string,
  reason: CardCancelReason,
): ChildPermissions => {
  const hasCard = getPermissions(childId).tabs.some(
    ({ cardSummary }) => cardSummary?.cardId === cardId,
  );
  if (!hasCard) throw new HttpError(404, 'CARD_NOT_FOUND', 'Kart bulunamadı.');
  if (!cancelReasons.includes(reason)) {
    throw new HttpError(422, 'INVALID_REASON', 'İptal nedeni seçin.');
  }
  if (db.cancelledCardIds.includes(cardId)) {
    throw new HttpError(409, 'ALREADY_CANCELLED', 'Bu kart daha önce iptal edilmiş.');
  }

  db.cancelledCardIds.push(cardId);
  return getPermissions(childId);
};
