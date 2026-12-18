import { formatCurrency } from '@/shared/lib';

import { isEffectivelyEnabled, type PermissionParents } from './permissionRules';
import type { LimitAmounts, PermissionTab, PermissionValues, SpendingLimit } from './types';
import { t } from '@/shared/i18n';

export const collectLimits = (tabs: PermissionTab[]): SpendingLimit[] =>
  tabs.flatMap(({ limits }) => limits ?? []);

export const collectAmounts = (limits: SpendingLimit[]): LimitAmounts =>
  Object.fromEntries(limits.map(({ id, amount }) => [id, amount]));

export function validateLimit(
  { maxAmount, currency }: SpendingLimit,
  amount: number,
): string | null {
  if (amount <= 0) return t('Limit 0’dan büyük olmalı.');
  if (amount > maxAmount) {
    return t('En fazla {{amount}} girebilirsiniz.', {
      amount: formatCurrency(maxAmount, currency),
    });
  }
  return null;
}

interface LimitDraft {
  limits: SpendingLimit[];
  amounts: LimitAmounts;
  draft: PermissionValues;
  parents: PermissionParents;
}

const getAmount = (limit: SpendingLimit, amounts: LimitAmounts) =>
  amounts[limit.id] ?? limit.amount;

const getActiveLimits = ({ limits, draft, parents }: LimitDraft) =>
  limits.filter(({ permissionId }) => isEffectivelyEnabled(permissionId, draft, parents));

export const getChangedLimits = (state: LimitDraft): SpendingLimit[] =>
  getActiveLimits(state).filter((limit) => getAmount(limit, state.amounts) !== limit.amount);

export const hasInvalidLimit = (state: LimitDraft): boolean =>
  getActiveLimits(state).some(
    (limit) => validateLimit(limit, getAmount(limit, state.amounts)) !== null,
  );

export const getLimitsToSave = (state: LimitDraft): LimitAmounts =>
  Object.fromEntries(
    getChangedLimits(state).map((limit) => [limit.id, getAmount(limit, state.amounts)]),
  );
