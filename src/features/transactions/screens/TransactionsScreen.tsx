import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlashList } from '@shopify/flash-list';
import { useCallback, useMemo, useState } from 'react';
import { Keyboard, RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import NotFound from '@/shared/assets/illustrations/not-found.svg';
import { formatCurrency } from '@/shared/lib';
import type { RootStackParamList } from '@/shared/navigation/types';
import { spacing, useColors } from '@/shared/theme';
import {
  Button,
  Dialog,
  EmptyState,
  ErrorState,
  Screen,
  SegmentedTabs,
  showToast,
  Skeleton,
  useKeyboardVisible,
} from '@/shared/ui';
import { runWithIdentity } from '@/shared/security';

import { useDecideTransactions, useTransactions } from '../api/transactionsApi';
import { ALL_DATES, filterTransactions, getPendingIds } from '../model/filterTransactions';
import type { TransactionFilterKey } from '../model/types';
import { SummaryBar } from '../ui/SummaryBar';
import { TransactionCard } from '../ui/TransactionCard';
import { TransactionFilters } from '../ui/TransactionFilters';
import { t } from '@/shared/i18n';

export function TransactionsScreen({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParamList, 'Transactions'>) {
  const colors = useColors();
  const { childId, childName } = route.params;
  const { data, error, isFetching, isRefetching, refetch } = useTransactions(childId);
  const decide = useDecideTransactions(childId);
  const [filter, setFilter] = useState<TransactionFilterKey>('ALL');
  const [range, setRange] = useState(ALL_DATES);
  const [search, setSearch] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const visibleItems = useMemo(
    () => (data ? filterTransactions(data.items, filter, range, search) : []),
    [data, filter, range, search],
  );
  const openDetail = useCallback(
    (transactionId: string) => {
      Keyboard.dismiss();
      navigation.navigate('TransactionDetail', { childId, childName, transactionId });
    },
    [childId, childName, navigation],
  );
  const isKeyboardVisible = useKeyboardVisible();

  if (!data) {
    return (
      <Screen title={t('Hesap Hareketleri')} scrollable={false}>
        {error ? (
          <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
        ) : (
          <View style={styles.list}>
            <Skeleton height={44} />
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} height={80} />
            ))}
          </View>
        )}
      </Screen>
    );
  }

  const { items, summary, emptyState, filterTabs } = data;
  const hasTransactions = items.length > 0;

  const approveAll = () =>
    decide.mutate(
      { transactionIds: getPendingIds(items), decision: 'APPROVE' },
      {
        onSuccess: () => showToast({ type: 'SUCCESS', title: t('İşlemler onaylandı') }),
        onError: (cause) =>
          showToast({
            type: 'ERROR',
            title: t('İşlemler onaylanamadı'),
            message: ApiError.from(cause).message,
          }),
        onSettled: () => setIsConfirmOpen(false),
      },
    );

  return (
    <Screen
      title={t('Hesap Hareketleri')}
      scrollable={false}
      stickyHeader={<SegmentedTabs tabs={filterTabs} selected={filter} onSelect={setFilter} />}
    >
      <FlashList
        data={visibleItems}
        keyExtractor={({ id }) => id}
        renderItem={({ item }) => <TransactionCard transaction={item} onPress={openDetail} />}
        ItemSeparatorComponent={ItemSeparator}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          hasTransactions ? (
            <View style={styles.header}>
              <TransactionFilters
                search={search}
                onSearch={setSearch}
                range={range}
                latestDay={items[0]?.date.slice(0, 10)}
                onChangeRange={setRange}
              />
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          !hasTransactions && emptyState ? (
            <EmptyState
              illustration={NotFound}
              title={emptyState.title}
              description={emptyState.description}
              action={
                <Button
                  title={emptyState.ctaText}
                  size="medium"
                  onPress={() => navigation.navigate('SendAllowance', { childId })}
                />
              }
            />
          ) : (
            <EmptyState
              illustration={NotFound}
              title={t('İşlem Bulunamadı')}
              description={
                search.trim()
                  ? t('“{{query}}” aramasıyla eşleşen işlem yok.', { query: search.trim() })
                  : t('Seçilen tarih ve işlem türüne ait işlemin bulunmuyor.')
              }
            />
          )
        }
      />
      {hasTransactions && search === '' && !isKeyboardVisible && (
        <SummaryBar summary={summary} onApproveAll={() => setIsConfirmOpen(true)} />
      )}
      {isConfirmOpen && (
        <Dialog
          title={t('İşlemleri onaylıyor musunuz?')}
          message={t('Toplam {{amount}} tutarındaki {{count}} işlem onaylanacak.', {
            amount: formatCurrency(summary.pendingApprovalTotal, summary.currency),
            count: summary.pendingApprovalCount,
          })}
          loading={decide.isPending}
          primary={{
            label: t('Onayla'),
            onPress: () =>
              void runWithIdentity(
                t('Bekleyen işlemleri onaylamak için kimliğinizi doğrulayın'),
                approveAll,
              ),
          }}
          secondary={{ label: t('Vazgeç'), onPress: () => setIsConfirmOpen(false) }}
        />
      )}
    </Screen>
  );
}

function ItemSeparator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  list: { gap: spacing.m, paddingHorizontal: spacing.xl, paddingVertical: spacing.l },
  content: { paddingHorizontal: spacing.xl, paddingVertical: spacing.l },
  header: { marginBottom: spacing.m },
  separator: { height: spacing.m },
});
