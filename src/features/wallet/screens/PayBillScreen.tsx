import { usePreventRemove } from '@react-navigation/native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import Success from '@/shared/assets/illustrations/success.svg';
import { formatCurrency, formatDay } from '@/shared/lib';
import { spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Dialog,
  EmptyState,
  ErrorState,
  RadioRow,
  Screen,
  showToast,
  Skeleton,
} from '@/shared/ui';
import { runWithIdentity } from '@/shared/security';

import { useBills, usePayBill, useWallet } from '../api/walletApi';

export function PayBillScreen() {
  const wallet = useWallet();
  const bills = useBills();
  const payBill = usePayBill();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  usePreventRemove(payBill.isPending, () => {});

  const failed = [wallet, bills].find(({ error, data }) => error && !data);
  const bill = bills.data?.find(({ id }) => id === selectedId);
  const hasEnoughBalance = !bill || !wallet.data || bill.amount <= wallet.data.balance;

  const pay = () => {
    if (!bill) return;
    payBill.mutate(bill.id, {
      onSuccess: () =>
        showToast({
          type: 'SUCCESS',
          title: 'Fatura ödendi',
          message: `${bill.provider} için ${formatCurrency(bill.amount)} ödendi.`,
        }),
      onError: (cause) =>
        showToast({
          type: 'ERROR',
          title: 'Fatura ödenemedi',
          message: ApiError.from(cause).message,
        }),
      onSettled: () => {
        setIsConfirmOpen(false);
        setSelectedId(null);
      },
    });
  };

  return (
    <Screen
      title="Ödeme Yap"
      footer={
        bills.data?.length !== 0 && (
          <Button
            testID="pay-bill"
            title={bill ? `${formatCurrency(bill.amount)} Öde` : 'Öde'}
            disabled={!bill || !wallet.data || !hasEnoughBalance}
            onPress={() => setIsConfirmOpen(true)}
          />
        )
      }
    >
      {wallet.data && bills.data ? (
        bills.data.length === 0 ? (
          <EmptyState
            illustration={Success}
            title="Ödenecek Fatura Yok"
            description="Tüm faturalarınız ödendi. Yeni faturalarınız burada görünecek."
          />
        ) : (
          <View accessibilityRole="radiogroup" style={styles.list}>
            <AppText variant="bodySBold">Bekleyen Faturalarım</AppText>
            {bills.data.map(({ id, provider, category, subscriberNo, amount, dueDate }) => (
              <RadioRow
                key={id}
                testID={`bill-${id}`}
                title={`${provider} · ${formatCurrency(amount)}`}
                description={`${category} · Abone no ${subscriberNo}\nSon ödeme ${formatDay(dueDate)}`}
                selected={id === selectedId}
                onPress={() => setSelectedId(id)}
              />
            ))}
            <AppText variant="bodySRegular" color={hasEnoughBalance ? 'textMuted' : 'error'}>
              {hasEnoughBalance
                ? `Kullanılabilir bakiyeniz: ${wallet.data.formattedBalance}`
                : 'Bakiyeniz bu fatura için yeterli değil.'}
            </AppText>
          </View>
        )
      ) : failed?.error ? (
        <ErrorState
          error={failed.error}
          retrying={failed.isFetching}
          onRetry={() => void failed.refetch()}
        />
      ) : (
        <View style={styles.list}>
          <Skeleton height={72} />
          <Skeleton height={72} />
          <Skeleton height={72} />
        </View>
      )}
      {isConfirmOpen && bill && (
        <Dialog
          title="Ödemeyi onaylıyor musunuz?"
          message={`${bill.provider} ${bill.category.toLocaleLowerCase('tr-TR')} için ${formatCurrency(bill.amount)} bakiyenizden düşecek.`}
          loading={payBill.isPending}
          primary={{
            label: 'Öde',
            onPress: () => void runWithIdentity('Faturayı ödemek için kimliğinizi doğrulayın', pay),
          }}
          secondary={{ label: 'Vazgeç', onPress: () => setIsConfirmOpen(false) }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing.m } });
