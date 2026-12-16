import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useChildren } from '@/features/children';
import { ApiError } from '@/shared/api';
import NoMember from '@/shared/assets/illustrations/no-member.svg';
import { formatCurrency } from '@/shared/lib';
import type { RootStackParamList } from '@/shared/navigation/types';
import { colors, radius, spacing } from '@/shared/theme';
import {
  AmountField,
  AppText,
  Button,
  Card,
  Dialog,
  EmptyState,
  ErrorState,
  Screen,
  showToast,
  Skeleton,
} from '@/shared/ui';

import { useSendAllowance, useWallet } from '../api/walletApi';
import { validateAllowance } from '../model/validateAllowance';

const QUICK_AMOUNTS = [100, 250, 500, 1000];

export function SendAllowanceScreen({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParamList, 'SendAllowance'>) {
  const wallet = useWallet();
  const children = useChildren();
  const sendAllowance = useSendAllowance();
  const [selectedId, setSelectedId] = useState(route.params?.childId ?? null);
  const [amount, setAmount] = useState(Math.round(route.params?.amount ?? 0));
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSent, setIsSent] = useState(false);

  usePreventRemove(sendAllowance.isPending, () => {});

  const isFinished = isSent && !sendAllowance.isPending;
  useEffect(() => {
    if (isFinished) navigation.goBack();
  }, [isFinished, navigation]);

  const failed = [wallet, children].find(({ error, data }) => error && !data);
  const recipients = children.data?.registeredChildren.filter(
    ({ account, status }) => account && status === 'ACTIVE',
  );
  const recipient =
    recipients?.find(({ id }) => id === selectedId) ??
    (recipients?.length === 1 ? recipients[0] : undefined);
  const error = wallet.data ? validateAllowance(amount, wallet.data.balance) : null;

  const send = () => {
    if (!recipient) return;
    sendAllowance.mutate(
      { childId: recipient.id, amount },
      {
        onSuccess: () => {
          setIsSent(true);
          setIsConfirmOpen(false);
          showToast({
            type: 'SUCCESS',
            title: 'Harçlık gönderildi',
            message: `${formatCurrency(amount)} ${recipient.fullName} hesabına aktarıldı.`,
          });
        },
        onError: (cause) => {
          setIsConfirmOpen(false);
          showToast({
            type: 'ERROR',
            title: 'Harçlık gönderilemedi',
            message: ApiError.from(cause).message,
          });
        },
      },
    );
  };

  return (
    <Screen
      title="Harçlık Gönder"
      footer={
        recipients?.length !== 0 && (
          <Button
            testID="send-allowance"
            title="Devam Et"
            disabled={!recipient || !wallet.data || error !== null}
            onPress={() => {
              Keyboard.dismiss();
              setIsConfirmOpen(true);
            }}
          />
        )
      }
    >
      {wallet.data && recipients ? (
        recipients.length === 0 ? (
          <EmptyState
            illustration={NoMember}
            title="Harçlık Gönderilecek Hesap Yok"
            description="Çocuğunuzun hesabı açıldığında buradan harçlık gönderebilirsiniz."
          />
        ) : (
          <View style={styles.content}>
            <View style={styles.section}>
              <AppText variant="bodySBold">Kime</AppText>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.options}
              >
                {recipients.map(({ id, fullName }) => {
                  const isSelected = id === recipient?.id;
                  return (
                    <Pressable
                      key={id}
                      testID={`recipient-${id}`}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: isSelected }}
                      onPress={() => setSelectedId(id)}
                      style={[styles.chip, isSelected && styles.selectedChip]}
                    >
                      <AppText variant="bodyMSemiBold" numberOfLines={1}>
                        {fullName}
                      </AppText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
            <View style={styles.section}>
              <AppText variant="bodySBold">Tutar</AppText>
              <Card style={styles.amount}>
                <AmountField
                  testID="allowance-amount"
                  label="Harçlık Tutarı"
                  value={amount}
                  onChange={setAmount}
                  error={amount > 0 ? error : null}
                />
                <View style={styles.quickAmounts}>
                  {QUICK_AMOUNTS.map((quickAmount) => (
                    <Pressable
                      key={quickAmount}
                      testID={`amount-${quickAmount}`}
                      accessibilityRole="button"
                      accessibilityLabel={formatCurrency(quickAmount)}
                      onPress={() => setAmount(quickAmount)}
                      style={[styles.quickAmount, amount === quickAmount && styles.selectedChip]}
                    >
                      <AppText
                        variant="bodySSemiBold"
                        numberOfLines={1}
                        style={styles.quickAmountText}
                      >
                        {quickAmount} TL
                      </AppText>
                    </Pressable>
                  ))}
                </View>
                <AppText variant="bodySRegular" color="textMuted">
                  Kullanılabilir bakiyeniz: {wallet.data.formattedBalance}
                </AppText>
              </Card>
            </View>
          </View>
        )
      ) : failed?.error ? (
        <ErrorState
          error={failed.error}
          retrying={failed.isFetching}
          onRetry={() => void failed.refetch()}
        />
      ) : (
        <View style={styles.content}>
          <Skeleton height={40} />
          <Skeleton height={160} />
        </View>
      )}
      {isConfirmOpen && recipient && (
        <Dialog
          title="Harçlığı onaylıyor musunuz?"
          message={`${formatCurrency(amount)}, ${recipient.fullName} hesabına hemen aktarılacak.`}
          loading={sendAllowance.isPending}
          primary={{ label: 'Gönder', onPress: send }}
          secondary={{ label: 'Vazgeç', onPress: () => setIsConfirmOpen(false) }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  section: { gap: spacing.s },
  options: { gap: spacing.s },
  chip: {
    maxWidth: 240,
    height: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.l,
    borderWidth: 1.5,
    borderColor: colors.disabled,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  selectedChip: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  amount: { gap: spacing.l, paddingTop: spacing.xl },
  quickAmounts: { flexDirection: 'row', gap: spacing.s },
  quickAmount: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.disabled,
    borderRadius: radius.m,
  },
  quickAmountText: { alignSelf: 'stretch', textAlign: 'center' },
});
