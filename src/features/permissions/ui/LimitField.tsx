import { memo } from 'react';

import { AmountField } from '@/shared/ui';

import { validateLimit } from '../model/limitRules';
import { selectAmount, selectIsEnabled, usePermissionDraft } from '../model/permissionDraftStore';
import type { SpendingLimit } from '../model/types';

interface LimitFieldProps {
  limit: SpendingLimit;
  hiddenWhenOff?: boolean;
}

export const LimitField = memo(function LimitField({
  limit,
  hiddenWhenOff = false,
}: LimitFieldProps) {
  const { id, label, permissionId, currency } = limit;
  const isEnabled = usePermissionDraft(selectIsEnabled(permissionId));
  const amount = usePermissionDraft(selectAmount(id));
  const setAmount = usePermissionDraft((state) => state.setAmount);

  if (!isEnabled && hiddenWhenOff) return null;

  return (
    <AmountField
      testID={id}
      label={label}
      value={amount}
      decimals={0}
      currency={currency}
      editable={isEnabled}
      error={isEnabled ? validateLimit(limit, amount) : null}
      onChange={(nextAmount) => setAmount(id, nextAmount)}
    />
  );
});
