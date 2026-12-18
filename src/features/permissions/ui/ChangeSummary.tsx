import { View } from 'react-native';

import { formatCurrency } from '@/shared/lib';
import { createStyles, radius, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';

import type { PermissionChange } from '../model/permissionRules';
import type { LimitAmounts, SpendingLimit } from '../model/types';
import { t } from '@/shared/i18n';

interface ChangeSummaryProps {
  changes: PermissionChange[];
  limits: SpendingLimit[];
  amounts: LimitAmounts;
}

export function ChangeSummary({ changes, limits, amounts }: ChangeSummaryProps) {
  const styles = useStyles();
  const toTitles = (enabled: boolean) =>
    changes
      .filter(({ isEnabled }) => isEnabled === enabled)
      .map(({ id, title }) => ({ id, text: title }));

  const groups = [
    { label: t('Açılacak'), items: toTitles(true) },
    { label: t('Kapanacak'), items: toTitles(false) },
    {
      label: t('Yeni limit'),
      items: limits
        .filter(({ id }) => id in amounts)
        .map(({ id, label, currency }) => ({
          id,
          text: `${label}: ${formatCurrency(amounts[id] ?? 0, currency)}`,
        })),
    },
  ].filter(({ items }) => items.length > 0);

  return (
    <View style={styles.container}>
      {groups.map(({ label, items }) => (
        <View key={label} style={styles.group}>
          <AppText variant="bodySBold">{label}</AppText>
          {items.map(({ id, text }) => (
            <AppText key={id} variant="bodySRegular">
              • {text}
            </AppText>
          ))}
        </View>
      ))}
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  container: {
    alignSelf: 'stretch',
    gap: spacing.m,
    padding: spacing.m,
    borderRadius: radius.m,
    backgroundColor: colors.background,
  },
  group: { gap: spacing.xs },
}));
