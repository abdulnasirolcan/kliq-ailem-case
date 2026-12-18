import { Pressable, StyleSheet, View } from 'react-native';

import { formatCurrency, formatDateTime } from '@/shared/lib';
import { spacing } from '@/shared/theme';
import { AppText, Card } from '@/shared/ui';

import type { MoneyRequest } from '../model/types';
import { t } from '@/shared/i18n';

interface MoneyRequestCardProps {
  request: MoneyRequest;
  onCancel: (request: MoneyRequest) => void;
}

export function MoneyRequestCard({ request, onCancel }: MoneyRequestCardProps) {
  const { id, contactName, amount, note, createdAt } = request;

  return (
    <Card testID={`request-${id}`} style={styles.card}>
      <View style={styles.row}>
        <AppText variant="bodyMSemiBold" numberOfLines={1} style={styles.grow}>
          {contactName}
        </AppText>
        <AppText variant="bodyMSemiBold">{formatCurrency(amount)}</AppText>
      </View>
      {note !== '' && <AppText variant="bodySRegular">{note}</AppText>}
      <View style={styles.row}>
        <AppText variant="bodyXSRegular" color="textMuted" style={styles.grow}>
          {formatDateTime(createdAt)}
        </AppText>
        <Pressable
          testID={`cancel-${id}`}
          accessibilityRole="button"
          accessibilityLabel={t('{{name}} isteğini iptal et', { name: contactName })}
          hitSlop={12}
          onPress={() => onCancel(request)}
        >
          <AppText variant="bodySBold" color="error">
            {t('İptal Et')}
          </AppText>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.s },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  grow: { flex: 1 },
});
