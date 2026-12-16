import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import NotFound from '@/shared/assets/illustrations/not-found.svg';
import type { RootStackParamList } from '@/shared/navigation/types';
import { colors, radius, spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Screen,
  showToast,
  Skeleton,
} from '@/shared/ui';

import { useDecideTransactions, useTransactions } from '../api/transactionsApi';
import { getChannelLabel, statusLabels } from '../model/labels';
import type { ApprovalDecision, Transaction } from '../model/types';
import { TransactionIcon } from '../ui/TransactionIcon';

const successTitles: Record<ApprovalDecision, string> = {
  APPROVE: 'İşlem onaylandı',
  REJECT: 'İşlem reddedildi',
};

const getRows = (transaction: Transaction) =>
  [
    ['İşlem No', transaction.id],
    ['İşlem Tipi', transaction.type === 'INCOME' ? 'Gelen Transfer' : 'Harcama'],
    ['Kategori', transaction.category],
    ['İşlem Tarihi', transaction.formattedDate],
    ['Kanal', getChannelLabel(transaction.channel)],
    ['Durum', statusLabels[transaction.status]],
    ['Açıklama', (transaction.requiresParentAction && transaction.approvalNote) || '-'],
  ] as const;

export function TransactionDetailScreen({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParamList, 'TransactionDetail'>) {
  const { childId, childName, transactionId } = route.params;
  const { data, error, isFetching, refetch } = useTransactions(childId);
  const decide = useDecideTransactions(childId);
  const transaction = data?.items.find(({ id }) => id === transactionId);

  const submit = (decision: ApprovalDecision) =>
    decide.mutate(
      { transactionIds: [transactionId], decision },
      {
        onSuccess: () => {
          showToast({ type: 'SUCCESS', title: successTitles[decision] });
          navigation.goBack();
        },
        onError: (cause) =>
          showToast({
            type: 'ERROR',
            title: 'İşlem sonuçlandırılamadı',
            message: ApiError.from(cause).message,
          }),
      },
    );
  const pendingDecision = decide.isPending ? decide.variables?.decision : null;

  return (
    <Screen
      title="İşlem Detayı"
      subtitle={childName}
      footer={
        transaction?.requiresParentAction && (
          <View style={styles.actions}>
            <Button
              testID="approve"
              title="Onayla"
              loading={pendingDecision === 'APPROVE'}
              disabled={pendingDecision === 'REJECT'}
              onPress={() => submit('APPROVE')}
            />
            <Button
              testID="reject"
              title="Reddet"
              variant="outline"
              loading={pendingDecision === 'REJECT'}
              disabled={pendingDecision === 'APPROVE'}
              onPress={() => submit('REJECT')}
            />
          </View>
        )
      }
    >
      {transaction ? (
        <Card style={styles.card}>
          <View
            style={[
              styles.summary,
              {
                backgroundColor:
                  transaction.type === 'EXPENSE' ? colors.errorSoft : colors.successSoft,
              },
            ]}
          >
            <TransactionIcon name={transaction.categoryIcon} background="surface" />
            <View style={styles.summaryTexts}>
              <AppText variant="bodyLBold" numberOfLines={2}>
                {transaction.title}
              </AppText>
              <AppText variant="bodyMMedium" color="textMuted" numberOfLines={1}>
                {transaction.category}
              </AppText>
            </View>
          </View>
          <View style={styles.rows}>
            {getRows(transaction).map(([label, value]) => (
              <View key={label} style={styles.row}>
                <AppText variant="bodyXSRegular" style={styles.label}>
                  {label}
                </AppText>
                <AppText variant="bodyXSRegular">:</AppText>
                <AppText variant="bodyXSSemiBold" style={styles.value}>
                  {value}
                </AppText>
              </View>
            ))}
          </View>
          <View style={[styles.row, styles.total]}>
            <AppText variant="bodySRegular" style={styles.label}>
              Tutar
            </AppText>
            <AppText variant="bodySRegular">:</AppText>
            <AppText variant="heading6" numberOfLines={1} adjustsFontSizeToFit style={styles.value}>
              {transaction.formattedAmount}
            </AppText>
          </View>
          {transaction.requiresParentAction && (
            <AppText variant="bodyXSRegular" color="textMuted">
              Kararınız yalnızca bu işlem için geçerlidir; çocuğunuzun izin ayarları değişmez.
            </AppText>
          )}
        </Card>
      ) : data ? (
        <EmptyState
          illustration={NotFound}
          title="İşlem Bulunamadı"
          description="Bu işlem artık görüntülenemiyor."
        />
      ) : error ? (
        <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
      ) : (
        <Skeleton height={360} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xl,
    marginTop: -spacing.s,
    padding: spacing.xl,
    borderRadius: radius.s * 2,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    padding: spacing.m,
    borderRadius: radius.m,
  },
  summaryTexts: { flex: 1, gap: spacing.xs },
  rows: { gap: spacing.m },
  row: { flexDirection: 'row', gap: spacing.xs },
  total: { alignItems: 'center', paddingVertical: spacing.s },
  label: { width: 100 },
  value: { flex: 1, textAlign: 'right' },
  actions: { gap: spacing.s },
});
