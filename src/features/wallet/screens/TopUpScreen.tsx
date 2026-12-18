import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Keyboard, StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import { formatCurrency } from '@/shared/lib';
import { useLeaveWhenDone } from '@/shared/navigation/useLeaveWhenDone';
import { spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Dialog,
  ErrorState,
  RadioRow,
  Screen,
  showToast,
  Skeleton,
} from '@/shared/ui';

import { useTopUp, useTopUpOptions } from '../api/walletApi';
import {
  type AmountLimit,
  createTopUpSchema,
  limitedResolver,
  type TopUpForm,
} from '../model/walletFormSchemas';
import { AmountCard } from '../ui/AmountCard';
import { t } from '@/shared/i18n';

const QUICK_AMOUNTS = [250, 500, 1000, 5000];

export function TopUpScreen() {
  const { data, error, isFetching, refetch } = useTopUpOptions();
  const topUp = useTopUp();
  const { control, formState, handleSubmit } = useForm<TopUpForm, AmountLimit>({
    mode: 'onChange',
    defaultValues: { bankAccountId: '', amount: 0 },
    context: { maxAmount: data?.maxAmount ?? 0 },
    resolver: limitedResolver(createTopUpSchema),
  });
  const selectedId = useWatch({ control, name: 'bankAccountId' });
  const amount = useWatch({ control, name: 'amount' });
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const leave = useLeaveWhenDone(topUp.isPending);

  const account = data?.accounts.find(({ id }) => id === selectedId);

  const submit = () => {
    if (!account) return;
    topUp.mutate(
      { bankAccountId: account.id, amount },
      {
        onSuccess: () => {
          leave();
          setIsConfirmOpen(false);
          showToast({
            type: 'SUCCESS',
            title: t('Para yüklendi'),
            message: t('{{amount}} hesabınıza eklendi.', { amount: formatCurrency(amount) }),
          });
        },
        onError: (cause) => {
          setIsConfirmOpen(false);
          showToast({
            type: 'ERROR',
            title: t('Para yüklenemedi'),
            message: ApiError.from(cause).message,
          });
        },
      },
    );
  };

  return (
    <Screen
      title={t('Para Yükle')}
      footer={
        <Button
          testID="top-up"
          title={t('Devam Et')}
          disabled={!account || !formState.isValid}
          onPress={() => {
            Keyboard.dismiss();
            void handleSubmit(() => setIsConfirmOpen(true))();
          }}
        />
      }
    >
      {data ? (
        <View style={styles.content}>
          <Controller
            control={control}
            name="bankAccountId"
            render={({ field }) => (
              <View accessibilityRole="radiogroup" style={styles.accounts}>
                <AppText variant="bodySBold">{t('Hangi hesabınızdan')}</AppText>
                {data.accounts.map(({ id, bankName, maskedIban }) => (
                  <RadioRow
                    key={id}
                    testID={`bank-${id}`}
                    title={bankName}
                    description={maskedIban}
                    selected={id === field.value}
                    onPress={() => field.onChange(id)}
                  />
                ))}
              </View>
            )}
          />
          <View style={styles.section}>
            <AppText variant="bodySBold">{t('Tutar')}</AppText>
            <Controller
              control={control}
              name="amount"
              render={({ field, fieldState }) => (
                <AmountCard
                  testID="top-up-amount"
                  label={t('Yüklenecek Tutar')}
                  value={field.value}
                  onChange={field.onChange}
                  quickAmounts={QUICK_AMOUNTS}
                  error={fieldState.error?.message ?? null}
                  hint={t('Tek seferde en fazla {{amount}} yükleyebilirsiniz.', {
                    amount: formatCurrency(data.maxAmount),
                  })}
                />
              )}
            />
          </View>
        </View>
      ) : error ? (
        <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
      ) : (
        <View style={styles.content}>
          <Skeleton height={56} />
          <Skeleton height={56} />
          <Skeleton height={160} />
        </View>
      )}
      {isConfirmOpen && account && (
        <Dialog
          title={t('Yüklemeyi onaylıyor musunuz?')}
          message={t('{{amount}}, {{bank}} hesabınızdan ({{iban}}) çekilecek.', {
            amount: formatCurrency(amount),
            bank: account.bankName,
            iban: account.maskedIban,
          })}
          loading={topUp.isPending}
          primary={{ label: t('Yükle'), onPress: submit }}
          secondary={{ label: t('Vazgeç'), onPress: () => setIsConfirmOpen(false) }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xl },
  section: { gap: spacing.s },
  accounts: { gap: spacing.m },
});
